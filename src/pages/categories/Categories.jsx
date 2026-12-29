import { useState, Fragment, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useOutletContext } from 'react-router-dom';
import { MoreVertical, Plus } from 'lucide-react';
import { Button } from '../../components/Button';
import { Badge } from '../../components/Badge';
import { AddCategoryDrawer } from './AddCategoryDrawer';
import { AddSubcategoryDrawer } from './AddSubcategoryDrawer';
import { ManageAttributesDrawer } from './ManageAttributesDrawer';
import { DeleteConfirmModal } from '../../components/DeleteConfirmModal';
import { categoryApi } from '../../api/category.api';
import { Pagination } from '../../components/Pagination';
import { useToast } from '../../context/ToastContext';
import { SERVER_BASE_URL } from '../../api/axios';

export default function Categories() {
    const { showToast } = useToast();
    const outletContext = useOutletContext();
    const setHeaderActions = outletContext?.setHeaderActions;

    const [categories, setCategories] = useState([]);
    const [loading, setloading] = useState(true);
    const [openMenuId, setOpenMenuId] = useState(null);
    const [menuPos, setMenuPos] = useState({ top: 0, right: 0, openUp: false });
    const [isCategoryDrawerOpen, setIsCategoryDrawerOpen] = useState(false);
    const [isSubcategoryDrawerOpen, setIsSubcategoryDrawerOpen] = useState(false);
    const [attributesCategory, setAttributesCategory] = useState(null);
    const [editingCategory, setEditingCategory] = useState(null);
    const [editingSubcategory, setEditingSubcategory] = useState(null);
    const [targetParentId, setTargetParentId] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [paginationInfo, setPaginationInfo] = useState({
        total: 0,
        totalPages: 1,
        limit: 10,
    });

    // Delete Modal States
    const [deleteModalState, setDeleteModalState] = useState({
        isOpen: false,
        item: null,
        itemType: 'category', // 'category' | 'subcategory'
        parentId: null,
    });

    const menuRef = useRef(null);

    //Fetch real categories fro Backend
    const fetchCategories = async (page = 1) => {
        try {
            setloading(true);
            const response = await categoryApi.getAllCategories({ page, limit: 10 });
            const fetchedList = response.data?.categories || [];

            // Save backend pagination metadata
            setPaginationInfo({
                total: response.data?.total ?? 0,
                totalPages: response.data?.totalPages ?? 1,
                limit: response.data?.limit ?? 10,
            });

            const formatted = fetchedList.map((cat) => ({
                ...cat,
                isExpanded: false,
            }));

            setCategories(formatted);
            setCurrentPage(page);
        } catch (error) {
            console.error('Failed to load categories:', error);
        } finally {
            setloading(false);
        }
    };

    useEffect(() => {
        fetchCategories(1);
    }, []);

    // Mount '+ Add category' button into Main Top Header
    useEffect(() => {
        if (setHeaderActions) {
            setHeaderActions(
                <Button
                    type="button"
                    onClick={() => {
                        setEditingCategory(null);
                        setIsCategoryDrawerOpen(true);
                    }}
                    variant="primary"
                    size="md"
                    icon={Plus}
                    className="w-auto px-5 h-[39px] text-[13px] rounded-[8px]"
                >
                    Add category
                </Button>
            );
        }
        return () => {
            if (setHeaderActions) setHeaderActions(null);
        };
    }, [setHeaderActions]);




    // Close dropdown menu on outside click, scroll or resize
    useEffect(() => {
        if (openMenuId === null) return;
        const close = () => setOpenMenuId(null);
        const handleOutsideClick = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) close();
        };

        document.addEventListener('mousedown', handleOutsideClick);
        window.addEventListener('scroll', close, true);
        window.addEventListener('resize', close);
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            window.removeEventListener('scroll', close, true);
            window.removeEventListener('resize', close);
        };
    }, [openMenuId]);

    const toggleExpand = async (catId) => {
        // 1. Expand / Collapse toggle
        setCategories((prev) =>
            prev.map((cat) =>
                cat.id === catId ? { ...cat, isExpanded: !cat.isExpanded } : cat
            )
        );

        // 2. Already subcategories load aagi iruntha thirumba API call panna venaam
        const targetCat = categories.find((c) => c.id === catId);
        if (targetCat?.subcategories && targetCat.subcategories.length > 0) return;

        // 3. Fetch exact subcategories of this category only
        try {
            const response = await categoryApi.getCategoryById(catId);
            const subList = response.data?.subcategories || [];

            setCategories((prev) =>
                prev.map((cat) =>
                    cat.id === catId ? { ...cat, subcategories: subList } : cat
                )
            );
        } catch (error) {
            console.error('Failed to load subcategories:', error);
        }
    };

    // Menu is rendered in document.body (portal) with fixed position,
    // so it is never clipped by the table. Opens upward near the bottom of the screen.
    const toggleMenu = (id, e, menuHeight = 200) => {
        e.stopPropagation();
        if (openMenuId === id) {
            setOpenMenuId(null);
            return;
        }
        const rect = e.currentTarget.getBoundingClientRect();
        const openUp = window.innerHeight - rect.bottom < menuHeight + 16;
        setMenuPos({
            top: openUp ? rect.top - 8 : rect.bottom + 8,
            right: window.innerWidth - rect.right,
            openUp,
        });
        setOpenMenuId(id);
    };

    const menuStyle = {
        position: 'fixed',
        top: menuPos.top,
        right: menuPos.right,
        transform: menuPos.openUp ? 'translateY(-100%)' : 'none',
    };

    const handleOpenAddSubcategory = (parentId) => {
        setTargetParentId(parentId);
        setOpenMenuId(null);
        setIsSubcategoryDrawerOpen(true);
    };

    const handlePromptDeleteCategory = (category) => {
        setOpenMenuId(null);
        setDeleteModalState({
            isOpen: true,
            item: category,
            itemType: 'category',
            parentId: null,
        });
    };

    const handlePromptDeleteSubcategory = (sub, parentId) => {
        setOpenMenuId(null);
        setDeleteModalState({
            isOpen: true,
            item: sub,
            itemType: 'subcategory',
            parentId,
        });
    };

    const handleConfirmDelete = async () => {
        const { item, itemType, parentId } = deleteModalState;
        if (!item) return;

        try {
            // 1. Call Backend Delete API (Soft deletes / deactivates category & subcategories)
            const res = await categoryApi.deleteCategory(item.id);
            showToast(res?.message || `${itemType === 'category' ? 'Category' : 'Subcategory'} deactivated successfully`, 'success');

            // 2. CASE A: Main category deactivation -> Refresh entire table
            if (itemType === 'category') {
                await fetchCategories(currentPage);
            }
            // 3. CASE B: Subcategory deactivation -> Refresh parent's subcategories list
            else if (itemType === 'subcategory') {
                const response = await categoryApi.getCategoryById(parentId);
                const subList = response.data?.subcategories || [];

                setCategories((prev) =>
                    prev.map((c) =>
                        c.id === parentId
                            ? {
                                ...c,
                                subcategories: subList,
                            }
                            : c
                    )
                );
            }
        } catch (error) {
            console.error('Failed to delete category:', error);
            const errorMsg = error.response?.data?.error?.message || 'Failed to delete category';
            showToast(errorMsg, 'error');
        } finally {
            setDeleteModalState({ isOpen: false, item: null, itemType: 'category', parentId: null });
        }
    };

    const handleSaveCategory = async ({ id, name, image_url }) => {
        try {
            const payload = {
                name_en: name,
                ...(image_url && { image_url }),
            };

            if (id) {
                // Edit Mode: PUT /categories/:id
                const res = await categoryApi.updateCategory(id, payload);
                showToast(res?.message || 'Category updated successfully', 'success');
            } else {
                // Create Mode: POST /categories
                const res = await categoryApi.createCategory(payload);
                showToast(res?.message || 'Category created successfully', 'success');
            }
            setEditingCategory(null);
            await fetchCategories(currentPage);
        } catch (error) {
            console.error('Failed to save category:', error);
            const errorMsg = error.response?.data?.error?.message || 'Failed to save category';
            showToast(errorMsg, 'error');
            throw error; // Re-throw so drawer catches it and displays inline error without closing
        }
    };

    const handleSaveSubcategory = async ({ id, parentId, name, image_url }) => {
        try {
            const payload = {
                parent_id: parentId,
                name_en: name,
                ...(image_url && { image_url }),
            };

            if (id) {
                // Edit Subcategory Mode: PUT /categories/:id
                const res = await categoryApi.updateCategory(id, payload);
                showToast(res?.message || 'Subcategory updated successfully', 'success');
            } else {
                // Create Subcategory Mode: POST /categories
                const res = await categoryApi.createCategory(payload);
                showToast(res?.message || 'Subcategory created successfully', 'success');
            }
            setEditingSubcategory(null);

            // Refresh Parent Category Subcategories list
            const response = await categoryApi.getCategoryById(parentId);
            const subList = response.data?.subcategories || [];

            setCategories((prev) =>
                prev.map((cat) =>
                    cat.id === parentId
                        ? {
                            ...cat,
                            isExpanded: true,
                            subcategories: subList,
                            subcategories_count: id ? cat.subcategories_count : (cat.subcategories_count || 0) + 1,
                        }
                        : cat
                )
            );
        } catch (error) {
            console.error('Failed to save subcategory:', error);
            const errorMsg = error.response?.data?.error?.message || 'Failed to save subcategory';
            showToast(errorMsg, 'error');
            throw error; // Re-throw so drawer catches it and displays inline error without closing
        }
    };

    const handleToggleHide = async (cat) => {
        try {
            const newHideState = !cat.is_hidden;
            const res = await categoryApi.hideCategory(cat.id, newHideState);
            showToast(res?.message || `Category is now ${newHideState ? 'hidden' : 'visible'}`, 'info');

            setCategories((prev) =>
                prev.map((c) => {
                    if (c.id === cat.id) {
                        const nextStatus = newHideState ? 'inactive' : 'active';
                        const nextHidden = newHideState ? 1 : 0;
                        return {
                            ...c,
                            is_hidden: nextHidden,
                            status: nextStatus,
                            // Cascade state update to child subcategories in frontend state too!
                            subcategories: (c.subcategories || []).map((sub) => ({
                                ...sub,
                                is_hidden: nextHidden,
                                status: nextStatus,
                            })),
                        };
                    }
                    return c;
                })
            );
        } catch (error) {
            console.error('Failed to toggle hide category:', error);
            const errorMsg = error.response?.data?.error?.message || 'Failed to toggle category visibility';
            showToast(errorMsg, 'error');
        } finally {
            setOpenMenuId(null);
        }
    };

    return (
        <div className="w-full space-y-3">
            {/* Categories Table Container */}
            <div
                className="w-full rounded-[14px] border border-white/[0.14] bg-black/40 backdrop-blur-md overflow-visible"
                style={{
                    padding: '10px 14px',
                }}
            >
                <div className="w-full overflow-x-auto max-h-[calc(100vh-260px)] overflow-y-auto">
                    <table className="w-full text-left border-collapse table-auto min-w-[700px]">
                        {/* Table Header */}
                        <thead className="sticky top-0 bg-[#0D0C0C] z-10">
                            <tr className="border-b border-white/[0.08] h-[30px]">
                                <th className="pb-2 text-[11px] font-medium font-['Outfit'] text-[#8E8E93] uppercase tracking-wider select-none px-4 w-[40%]">
                                    CATEGORY
                                </th>
                                <th className="pb-2 text-[11px] font-medium font-['Outfit'] text-[#8E8E93] uppercase tracking-wider select-none px-4 w-[20%]">
                                    SUBCATEGORIES
                                </th>
                                <th className="pb-2 text-[11px] font-medium font-['Outfit'] text-[#8E8E93] uppercase tracking-wider select-none px-4 w-[20%]">
                                    LIVE POSTS
                                </th>
                                <th className="pb-2 text-[11px] font-medium font-['Outfit'] text-[#8E8E93] uppercase tracking-wider select-none px-4 w-[12%]">
                                    STATUS
                                </th>
                                <th className="pb-2 text-[11px] font-medium font-['Outfit'] text-[#8E8E93] uppercase tracking-wider select-none px-4 w-[8%] text-right">
                                    {/* Actions Column */}
                                </th>
                            </tr>
                        </thead>

                        {/* Table Body */}
                        <tbody className="divide-y divide-white/[0.06] text-[13px] font-['Jost']">
                            {categories.map((cat) => (
                                <Fragment key={cat.id}>
                                    {/* Main Category Row (Compact height: 48px to fit viewport) */}
                                    <tr
                                        onClick={() => toggleExpand(cat.id)}
                                        className="h-[52px] transition-colors duration-150 hover:bg-white/[0.04] text-stone-200 cursor-pointer select-none"
                                    >
                                        {/* Category Name & Thumbnail */}
                                        <td className="px-4 align-middle">
                                            <div className="flex items-center gap-3">
                                                {cat.image_url ? (
                                                    <img
                                                        src={cat.image_url.startsWith('http') ? cat.image_url : `${SERVER_BASE_URL}${cat.image_url}`}
                                                        alt={cat.name_en}
                                                        className="w-10 h-10 rounded-[10px] object-cover border border-white/[0.12] bg-stone-900 shrink-0"
                                                    />
                                                ) : (
                                                    <div className="w-9 h-9 rounded-[8px] border border-white/[0.08] bg-white/[0.03] flex items-center justify-center text-[11px] text-stone-500 font-medium shrink-0">
                                                        {(cat.name_en || cat.name || 'C').charAt(0).toUpperCase()}
                                                    </div>
                                                )}
                                                <span className="text-[14px] font-medium text-white font-['Outfit'] hover:text-[#EECF8F] transition-colors truncate">
                                                    {cat.name_en || cat.name}
                                                </span>
                                            </div>
                                        </td>

                                        {/* Subcategories count */}
                                        <td className="px-4 align-middle text-stone-300">
                                            {cat.subcategories_count ?? 0}
                                        </td>

                                        {/* Live Posts count */}
                                        <td className="px-4 align-middle text-stone-300 font-medium">
                                            {cat.live_posts_count ?? 0}
                                        </td>

                                        {/* Status Badge */}
                                        <td className="px-4 align-middle">
                                            <Badge status={cat.status} />
                                        </td>

                                        {/* Action 3-dots Button with Figma Dropdown Popup */}
                                        <td className="px-4 align-middle text-right relative">
                                            <button
                                                type="button"
                                                onClick={(e) => toggleMenu(cat.id, e)}
                                                className={`w-[34px] h-[34px] rounded-[8px] transition-all flex items-center justify-center ml-auto cursor-pointer ${openMenuId === cat.id
                                                    ? 'bg-white/[0.2] text-white border border-white/[0.3]'
                                                    : 'bg-white/[0.1] hover:bg-white/[0.18] text-stone-300 hover:text-white'
                                                    }`}
                                                title="Actions"
                                            >
                                                <MoreVertical className="w-4 h-4" />
                                            </button>

                                            {/* Figma Action Dropdown Menu */}
                                            {openMenuId === cat.id && createPortal(
                                                <div
                                                    ref={menuRef}
                                                    style={menuStyle}
                                                    className="z-[1000] w-[152px] rounded-[12px] border border-white/[0.14] bg-[#0D0C0C] p-[16px] flex flex-col gap-[14px] text-left select-none animate-in fade-in zoom-in-95 duration-150 shadow-[0px_12px_32px_0px_rgba(0,0,0,0.6)]"
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setOpenMenuId(null);
                                                            setEditingCategory(cat);
                                                            setIsCategoryDrawerOpen(true);
                                                        }}
                                                        className="text-[13px] font-normal text-white hover:text-[#EECF8F] font-['Outfit'] transition-colors text-left cursor-pointer"
                                                    >
                                                        Edit category
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleOpenAddSubcategory(cat.id)}
                                                        className="text-[13px] font-normal text-white hover:text-[#EECF8F] font-['Outfit'] transition-colors text-left cursor-pointer"
                                                    >
                                                        Add subcategory
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleToggleHide(cat);
                                                        }}
                                                        className="text-[13px] font-normal text-white hover:text-[#EECF8F] font-['Outfit'] transition-colors text-left cursor-pointer"
                                                    >
                                                        {cat.is_hidden ? 'Unhide category' : 'Hide category'}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handlePromptDeleteCategory(cat)}
                                                        className="text-[13px] font-normal text-[#E05364] hover:text-rose-400 font-['Outfit'] transition-colors text-left cursor-pointer"
                                                    >
                                                        Delete category
                                                    </button>
                                                </div>,
                                                document.body
                                            )}
                                        </td>
                                    </tr>

                                    {/* Subcategories Nested Section */}
                                    {cat.isExpanded && cat.subcategories?.length > 0 && (
                                        <>
                                            {cat.subcategories.map((sub) => (
                                                <tr
                                                    key={sub.id}
                                                    className="h-[44px] transition-colors duration-150 hover:bg-white/[0.02] text-stone-300 bg-white/[0.01]"
                                                >
                                                    {/* Indented Subcategory Name & Thumbnail */}
                                                    <td className="px-4 pl-10 align-middle">
                                                        <div className="flex items-center gap-2.5">
                                                            {sub.image_url ? (
                                                                <img
                                                                    src={sub.image_url.startsWith('http') ? sub.image_url : `${SERVER_BASE_URL}${sub.image_url}`}
                                                                    alt={sub.name_en}
                                                                    className="w-7 h-7 rounded-[6px] object-cover border border-white/[0.1] bg-stone-900 shrink-0"
                                                                />
                                                            ) : (
                                                                <div className="w-7 h-7 rounded-[6px] border border-white/[0.06] bg-white/[0.02] flex items-center justify-center text-[9px] text-stone-500 font-medium shrink-0">
                                                                    {(sub.name_en || 'S').charAt(0).toUpperCase()}
                                                                </div>
                                                            )}
                                                            <span className="text-[13px] font-normal text-stone-300 font-['Outfit'] truncate">
                                                                {sub.name_en}
                                                            </span>
                                                        </div>
                                                    </td>

                                                    {/* Dash for subcategory count */}
                                                    <td className="px-4 align-middle text-[#8E8E93]">
                                                        —
                                                    </td>

                                                    {/* Live Posts */}
                                                    <td className="px-4 align-middle text-stone-300">
                                                        {sub.live_posts_count}
                                                    </td>

                                                    {/* Live Badge */}
                                                    <td className="px-4 align-middle">
                                                        <Badge status={sub.status} />
                                                    </td>

                                                    {/* Subcategory Action Button & Dropdown */}
                                                    <td className="px-4 align-middle text-right relative">
                                                        <button
                                                            type="button"
                                                            onClick={(e) => toggleMenu(sub.id, e, 130)}
                                                            className={`w-[34px] h-[34px] rounded-[8px] transition-all flex items-center justify-center ml-auto cursor-pointer ${openMenuId === sub.id
                                                                ? 'bg-white/[0.2] text-white border border-white/[0.3]'
                                                                : 'bg-white/[0.1] hover:bg-white/[0.18] text-stone-300 hover:text-white'
                                                                }`}
                                                            title="Actions"
                                                        >
                                                            <MoreVertical className="w-4 h-4" />
                                                        </button>

                                                        {openMenuId === sub.id && createPortal(
                                                            <div
                                                                ref={menuRef}
                                                                style={menuStyle}
                                                                className="z-[1000] w-[152px] rounded-[12px] border border-white/[0.14] bg-[#0D0C0C] p-[16px] flex flex-col gap-[14px] text-left select-none animate-in fade-in zoom-in-95 duration-150 shadow-[0px_12px_32px_0px_rgba(0,0,0,0.6)]"
                                                            >
                                                                <button
                                                                    type="button"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setOpenMenuId(null);
                                                                        setAttributesCategory({
                                                                            ...sub,
                                                                            parent_id: cat.id,
                                                                            parent_name: cat.name_en || cat.name,
                                                                        });
                                                                    }}
                                                                    className="text-[13px] font-['Jost'] text-stone-200 hover:text-[#EECF8F] text-left transition-colors cursor-pointer"
                                                                >
                                                                    Manage fields
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setOpenMenuId(null);
                                                                        setEditingSubcategory({ ...sub, parent_id: cat.id });
                                                                        setIsSubcategoryDrawerOpen(true);
                                                                    }}
                                                                    className="text-[13px] font-normal text-white hover:text-[#EECF8F] font-['Outfit'] transition-colors text-left cursor-pointer"
                                                                >
                                                                    Edit subcategory
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={async (e) => {
                                                                        e.stopPropagation();
                                                                        setOpenMenuId(null);
                                                                        const isCurrentlyHidden = Boolean(sub.is_hidden || sub.status === 'inactive');
                                                                        const newHideState = !isCurrentlyHidden;
                                                                        try {
                                                                            await categoryApi.hideCategory(sub.id, newHideState);
                                                                            const res = await categoryApi.getCategoryById(cat.id);
                                                                            setCategories((prev) =>
                                                                                prev.map((c) =>
                                                                                    c.id === cat.id ? { ...c, subcategories: res.data?.subcategories || [] } : c
                                                                                )
                                                                            );
                                                                        } catch (err) {
                                                                            console.error('Failed to toggle subcategory hide:', err);
                                                                        }
                                                                    }}
                                                                    className="text-[13px] font-normal text-white hover:text-[#EECF8F] font-['Outfit'] transition-colors text-left cursor-pointer"
                                                                >
                                                                    {(sub.is_hidden || sub.status === 'inactive') ? 'Unhide subcategory' : 'Hide subcategory'}
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handlePromptDeleteSubcategory(sub, cat.id)}
                                                                    className="text-[13px] font-normal text-[#E05364] hover:text-rose-400 font-['Outfit'] transition-colors text-left cursor-pointer"
                                                                >
                                                                    Delete subcategory
                                                                </button>
                                                            </div>,
                                                            document.body
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}


                                            {/* Add Subcategory Row with Golden Link */}
                                            <tr className="h-[40px] bg-white/[0.005]">
                                                <td colSpan={5} className="px-4 pl-10 align-middle">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleOpenAddSubcategory(cat.id)}
                                                        className="text-[13px] font-medium text-[#EECF8F]/90 hover:text-[#EECF8F] font-['Outfit'] transition-colors flex items-center gap-1.5 cursor-pointer py-1"
                                                    >
                                                        <span>Add subcategory</span>
                                                    </button>
                                                </td>
                                            </tr>
                                        </>
                                    )}
                                </Fragment>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Reusable Pagination Component */}
                <div className="px-4 pb-3 pt-2 border-t border-white/[0.06]">
                    <Pagination
                        currentPage={currentPage}
                        totalPages={paginationInfo.totalPages}
                        totalItems={paginationInfo.total}
                        limit={paginationInfo.limit}
                        onPageChange={(newPage) => fetchCategories(newPage)}
                    />
                </div>
            </div>



            {/* Right Slide-over Add/Edit Category Drawer */}
            <AddCategoryDrawer
                isOpen={isCategoryDrawerOpen}
                onClose={() => {
                    setIsCategoryDrawerOpen(false);
                    setEditingCategory(null);
                }}
                initialData={editingCategory}
                onSave={handleSaveCategory}
            />

            {/* Right Slide-over Add/Edit Subcategory Drawer */}
            <AddSubcategoryDrawer
                isOpen={isSubcategoryDrawerOpen}
                onClose={() => {
                    setIsSubcategoryDrawerOpen(false);
                    setEditingSubcategory(null);
                }}
                categories={categories}
                defaultParentId={targetParentId}
                initialData={editingSubcategory}
                onSave={handleSaveSubcategory}
            />

            {/* Right Slide-over Manage Dynamic Form Fields Drawer */}
            <ManageAttributesDrawer
                isOpen={Boolean(attributesCategory)}
                onClose={() => setAttributesCategory(null)}
                category={attributesCategory}
            />

            {/* Delete Confirmation Modal (420 x 354) matching Figma Spec */}
            <DeleteConfirmModal
                isOpen={deleteModalState.isOpen}
                onClose={() =>
                    setDeleteModalState({
                        isOpen: false,
                        item: null,
                        itemType: 'category',
                        parentId: null,
                    })
                }
                onConfirm={handleConfirmDelete}
                onHideInstead={() => {
                    if (deleteModalState.item) {
                        handleToggleHide(deleteModalState.item);
                    }
                }}
                itemName={deleteModalState.item?.name_en || deleteModalState.item?.name}
                itemType={deleteModalState.itemType}
                livePostsCount={deleteModalState.item?.live_posts_count ?? 0}
            />
        </div>
    );
}
