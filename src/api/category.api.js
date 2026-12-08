import api from './axios'

export const categoryApi = {
    //1. GET: Fetch All Categories with Subcategories Live count 

    getAllCategories : async (params ={}) =>{
        const response = await api.get('/categories',{params});
        return response.data
    },

    // 1b. GET Category Details by ID (Returns exact subcategories only)
    getCategoryById: async (id) => {
        const response = await api.get(`/categories/${id}`);
        return response.data;
    },

//2.POST:Create categoryor Subcategory 
  createCategory: async (payload) => {
  const response = await api.post('/categories', payload);
  return response.data;
},


//3.PUT:Update
   updateCategory: async (id, payload) => {
  const response = await api.put(`/categories/${id}`, payload);
  return response.data;
},




//4.PATCH: HIDE
   hideCategory: async (id,isHidden) =>{
    const response = await api.patch(`/categories/${id}/hide`,{is_hidden: isHidden});
    return response.data;
   },


  // 5. DELETE: Delete Category or Subcategory
  deleteCategory: async (id) => {
    const response = await api.delete(`/categories/${id}`);
    return response.data;
  },

  // 6. Upload Category Thumbnail / Image (multipart/form-data)
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    const response = await api.post('/categories/upload-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // 7. Dynamic Category Attributes (Form Fields)
  getAttributes: async (categoryId) => {
    const response = await api.get(`/categories/${categoryId}/attributes`);
    return response.data;
  },

  createAttribute: async (categoryId, payload) => {
    const response = await api.post(`/categories/${categoryId}/attributes`, payload);
    return response.data;
  },

  updateAttribute: async (categoryId, attrId, payload) => {
    const response = await api.put(`/categories/${categoryId}/attributes/${attrId}`, payload);
    return response.data;
  },

  deleteAttribute: async (categoryId, attrId) => {
    const response = await api.delete(`/categories/${categoryId}/attributes/${attrId}`);
    return response.data;
  },
};