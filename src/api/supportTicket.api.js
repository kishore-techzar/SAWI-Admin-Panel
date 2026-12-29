import api from './axios';

export const supportTicketApi = {
	getTickets: async (params = {}) => {
		const response = await api.get('/admin/support-tickets', { params });
		return response.data;
	},

	getTicketById: async (id) => {
		const response = await api.get(`/admin/support-tickets/${id}`);
		return response.data;
	},

	updateTicket: async (id, payload) => {
		const response = await api.patch(`/admin/support-tickets/${id}`, payload);
		return response.data;
	},

	decideTicket: async (id, payload) => {
		const response = await api.post(`/admin/support-tickets/${id}/decision`, payload);
		return response.data;
	},

	resendNotice: async (id) => {
		const response = await api.post(`/admin/support-tickets/${id}/resend-notice`);
		return response.data;
	},
};
