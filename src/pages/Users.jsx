import { useState } from 'react';
import { Search, ChevronDown, MoreVertical } from 'lucide-react';
import { Table } from '../components/Table';
import { Badge } from '../components/Badge';

// Initial Mock data matching Figma design
const INITIAL_USERS = [
  {
    id: 1,
    name: 'Ahmed K.',
    email: 'ahmed.k@gmail.com',
    phone: '+971 50 123 4567',
    joined: '8 Oct 2026',
    location: 'Downtown Dubai',
    livePosts: 18,
    soldPosts: 38,
    rating: '4.8',
    reviewsCount: 32,
    status: 'Active',
  },
  {
    id: 2,
    name: 'Sara M.',
    email: 'sara.m@gmail.com',
    phone: '+971 55 810 2244',
    joined: '2 Oct 2026',
    location: 'Dubai Marina',
    livePosts: 6,
    soldPosts: 12,
    rating: '4.9',
    reviewsCount: 11,
    status: 'Active',
  },
  {
    id: 3,
    name: 'Omar H.',
    email: 'omar.h@outlook.com',
    phone: '+971 52 700 9911',
    joined: '28 Sep 2026',
    location: 'Deira',
    livePosts: 3,
    soldPosts: 5,
    rating: '4.2',
    reviewsCount: 4,
    status: 'Active',
  },
  {
    id: 4,
    name: 'Lina T.',
    email: 'lina.t@gmail.com',
    phone: '+971 56 332 1180',
    joined: '21 Sep 2026',
    location: 'JLT',
    livePosts: 9,
    soldPosts: 21,
    rating: '4.7',
    reviewsCount: 17,
    status: 'Active',
  },
  {
    id: 5,
    name: 'Yousef A.',
    email: 'yousef.a@gmail.com',
    phone: '+971 50 455 6633',
    joined: '14 Sep 2026',
    location: 'Al Barsha',
    livePosts: 2,
    soldPosts: 0,
    rating: null,
    reviewsCount: 0,
    status: 'Suspended',
  },
  {
    id: 6,
    name: 'Noor S.',
    email: 'noor.s@icloud.com',
    phone: '+971 54 909 1520',
    joined: '9 Sep 2026',
    location: 'Business Bay',
    livePosts: 14,
    soldPosts: 29,
    rating: '4.6',
    reviewsCount: 22,
    status: 'Active',
  },
  {
    id: 7,
    name: 'Khalid R.',
    email: 'khalid.r@gmail.com',
    phone: '+971 58 221 7788',
    joined: '2 Sep 2026',
    location: 'Sharjah',
    livePosts: 1,
    soldPosts: 2,
    rating: '5.0',
    reviewsCount: 2,
    status: 'Active',
  },
];

export default function Users() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [users] = useState(INITIAL_USERS);

  // Filtered users by search term and status
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.phone.includes(searchTerm);

    const matchesStatus =
      statusFilter === 'All' ||
      u.status.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  // Table Column Definitions
  const columns = [
    {
      key: 'user',
      label: 'USER',
      className: 'w-[26%]',
      render: (row) => (
        <div className="flex items-center gap-3">
          {/* Avatar with Bronze/Sand Gradient matching Figma */}
          <div className="w-[38px] h-[38px] rounded-full bg-gradient-to-br from-[#8C7A68] to-[#54483C] flex items-center justify-center text-white/90 text-sm font-medium shrink-0 border border-white/[0.08] shadow-inner">
            {row.name.charAt(0)}
          </div>
          <div className="flex flex-col">
            <span className="text-[14px] font-medium text-white font-['Outfit']">
              {row.name}
            </span>
            <span className="text-[12px] text-[#8E8E93] font-['Jost']">
              {row.email}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      label: 'PHONE',
      className: 'w-[14%]',
      render: (row) => (
        <span className="text-[13px] text-stone-300 font-['Jost']">
          {row.phone}
        </span>
      ),
    },
    {
      key: 'joined',
      label: 'JOINED',
      className: 'w-[12%]',
      render: (row) => (
        <span className="text-[13px] text-[#8E8E93] font-['Jost']">
          {row.joined}
        </span>
      ),
    },
    {
      key: 'location',
      label: 'LOCATION',
      className: 'w-[14%]',
      render: (row) => (
        <span className="text-[13px] text-stone-300 font-['Jost']">
          {row.location}
        </span>
      ),
    },
    {
      key: 'posts',
      label: 'POSTS',
      className: 'w-[14%]',
      render: (row) => (
        <span className="text-[13px] text-stone-300 font-['Jost']">
          <span className="text-white">{row.livePosts} live</span>
          <span className="text-[#8E8E93] mx-1.5">·</span>
          <span className="text-stone-400">{row.soldPosts} sold</span>
        </span>
      ),
    },
    {
      key: 'reviews',
      label: 'REVIEWS',
      className: 'w-[10%]',
      render: (row) => (
        <span className="text-[13px] text-stone-300 font-['Jost']">
          {row.rating ? (
            <>
              <span className="text-white font-medium">{row.rating}</span>
              <span className="text-[#8E8E93] ml-1">({row.reviewsCount})</span>
            </>
          ) : (
            <span className="text-[#8E8E93]">No reviews</span>
          )}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'STATUS',
      className: 'w-[8%]',
      render: (row) => <Badge status={row.status} />,
    },
    {
      key: 'actions',
      label: '',
      className: 'w-[48px] text-right',
      render: () => (
        <button
          type="button"
          className="p-1.5 rounded-[8px] border border-white/[0.08] hover:border-white/[0.2] bg-white/[0.02] hover:bg-white/[0.06] text-stone-400 hover:text-white transition-all cursor-pointer"
        >
          <MoreVertical className="w-4 h-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="w-full space-y-6">
     

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
        {/* Search Input Box */}
        <div className="relative flex-1 w-full">
          <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-stone-500">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, email or phone"
            className="w-full h-[40px] pl-10 pr-4 rounded-[10px] bg-black/40 border border-white/[0.08] text-white placeholder:text-[13px] placeholder:text-[#8E8E93] text-[13px] font-['Jost'] outline-none focus:border-[#46050D] focus:ring-1 focus:ring-[#46050D] transition-colors"
          />
        </div>

        {/* Status Dropdown */}
        <div className="relative shrink-0">
          <button
            type="button"
            className="h-[40px] px-3.5 rounded-[10px] bg-black/40 border border-white/[0.08] text-stone-300 text-[13px] font-['Jost'] flex items-center gap-2 hover:border-white/[0.2] transition-colors"
          >
            <span>Status: All</span>
            <ChevronDown className="w-3.5 h-3.5 text-stone-500" />
          </button>
        </div>

        {/* Sort Dropdown */}
        <div className="relative shrink-0">
          <button
            type="button"
            className="h-[40px] px-3.5 rounded-[10px] bg-black/40 border border-white/[0.08] text-stone-300 text-[13px] font-['Jost'] flex items-center gap-2 hover:border-white/[0.2] transition-colors"
          >
            <span>Sort: Newest</span>
            <ChevronDown className="w-3.5 h-3.5 text-stone-500" />
          </button>
        </div>
      </div>

      {/* Reusable Common Table Component with Built-in Pagination */}
      <Table
        columns={columns}
        data={filteredUsers}
        pagination={{
          currentPage,
          totalPages: 10,
          totalItems: 12480,
          itemsPerPage: 7,
          onPageChange: (newPage) => setCurrentPage(newPage),
        }}
      />
    </div>
  );
}

