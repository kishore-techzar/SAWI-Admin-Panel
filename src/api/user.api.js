import api from './axios';

export const userApi = {
    
    getUsers: async (params ={}) => {
        const response = await api.get('/admin/users', {params});
        return response.data;
    },

    getUserById: async (id) =>{
        const response = await api.get(`/admin/users/${id}`);
        return response.data;
    },

    // warnUser: async (id,reason)=>{
    //     const response = await api.post(`/admin/users/${id}/warnings`,{reason});
    //     return response.data
    // },

    getSuspensionReasons: async () => {
        const response = await api.get('/admin/users/suspension-reasons');
        return response.data;
    },

    suspendUser: async (id, payload)=>{
        const response = await api.post(`/admin/users/${id}/suspend-user`, payload);
        return response.data;
    },

    reinstateUser: async (id) =>{
        const response = await api.delete(`/admin/users/${id}/reinstate-user`);
        return response.data;
    }
}