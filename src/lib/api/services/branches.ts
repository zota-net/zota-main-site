import { api } from '../client';
import type {
  Branch,
  CreateBranchRequest,
  UpdateBranchRequest,
  ApiResponse,
} from '../types';

// Nginx proxies /bop/ → base-operations-service:3000
// Branches are client-scoped; the auth interceptor already attaches the token.

export const branchService = {
  list: (clientId: string, includeAll = false) =>
    api
      .get<ApiResponse<Branch[]>>(
        `/bop/clients/${clientId}/branches${includeAll ? '?includeAll=true' : ''}`
      )
      .then((response) => {
        const raw = response as unknown as { data?: Branch[] } | Branch[];
        if (Array.isArray(raw)) return raw;
        return Array.isArray(raw?.data) ? raw.data : [];
      }),

  create: (clientId: string, data: CreateBranchRequest) =>
    api.post<ApiResponse<Branch>>(`/bop/clients/${clientId}/branches`, data),

  getById: (id: string) => api.get<ApiResponse<Branch>>(`/bop/branches/${id}`),

  update: (clientId: string, id: string, data: UpdateBranchRequest) =>
    api.put<ApiResponse<Branch>>(`/bop/clients/${clientId}/branches/${id}`, data),

  disable: (clientId: string, id: string) =>
    api.delete<ApiResponse>(`/bop/clients/${clientId}/branches/${id}`),
};
