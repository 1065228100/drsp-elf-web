import $ajax from '../script/ajax'

export default {
  // externalUserCreate: (params) => $ajax({ url: '/drsp_elf/external_user/create', method: 'POST', data: params }),
  // 备案新增
  externalUserCreate: (data) => $ajax({ url: '/drsp_elf/external_user/create', method: 'POST', type: 'body', data: data }),
  // 备案分页
  externalUserPage: (data) => $ajax({ url: '/drsp_elf/external_user/page', method: 'POST', type: 'body', data: data }),
  // 备案审核
  externalUserOperation: (data) => $ajax({ url: '/drsp_elf/external_user/operation', method: 'POST', type: 'body', data: data }),
  // 批量备案审核
  batchExternalUserOperation: (data) => $ajax({ url: '/drsp_elf/external_user/batch_operation', method: 'POST', type: 'body', data: data }),
  // 备案详情
  externalUserDetail: (params) => $ajax({ url: '/drsp_elf/external_user/detail', method: 'GET', data: params }),
  // 备案左侧组织树
  orgAlltree: (params) => $ajax({ url: '/drsp_operation/org/all/children/tree', method: 'GET', data: params }),
  // 备案左侧组织树(跨租户)
  orgAlltree1: (params) => $ajax({ url: '/drsp_operation/org/all/list', method: 'GET', data: params }),
  // 服务商列表
  externalServiceProvider: (params) => $ajax({ url: '/drsp_elf/external_service_provider/list', method: 'GET', data: params }),
}