import $ajax from '../script/ajax'

export default {
  // externalUserCreate: (params) => $ajax({ url: '/drsp_elf/external_user/create', method: 'POST', data: params }),
  // 新增服务商
  externalServiceProviderCreate: (data) => $ajax({ url: '/drsp_elf/external_service_provider/create', method: 'POST', type: 'body', data: data }),
  // 删除服务商
  externalServiceProviderDelete: (data) => $ajax({ url: '/drsp_elf/external_service_provider/delete', method: 'DELETE', type: 'query', data: data }),
  // 服务商绑定机构
  externalServiceProviderOrgBind: (data) => $ajax({ url: '/drsp_elf/external_service_provider/org/bind', method: 'POST', type: 'body', data: data }),
  // 查询全部服务商分配的机构
  externalServiceProviderOrgList: (data) => $ajax({ url: '/drsp_elf/external_service_provider/org/list', method: 'GET', type: 'query', data: data }),
  // 分页查询服务商分配的机构
  externalServiceProviderOrgPage: (data) => $ajax({ url: '/drsp_elf/external_service_provider/org/page', method: 'POST', type: 'body', data: data }),
  // 分页查询服务商
  externalServiceProviderPage: (data) => $ajax({ url: '/drsp_elf/external_service_provider/page', method: 'POST', type: 'body', data: data }),
  // 修改服务商
  externalServiceProviderUpdate: (data) => $ajax({ url: '/drsp_elf/external_service_provider/update', method: 'POST', type: 'body', data: data }),
  // 查询全部服务商
  externalServiceProviderList: (data) => $ajax({ url: '/drsp_elf/external_service_provider/list', method: 'GET', data: data }),
  // 词典枚举列表
  getDictionaryValueList: (data) => $ajax({ url: `/drsp_operation/dictionary/value/list`, method: 'GET', type: 'query', data: data }),
  // 导出服务商
  externalServiceProviderExport: (data) => $ajax({ url: `/drsp_elf/external_service_provider/export`, method: 'POST', type: 'body', data: data }),
  // 省市区列表
  getGeoAreaList: (data) => $ajax({ url: `/drsp_operation/area/children`, method: 'GET', type: 'query', data: data }),
  // 服务商详情
  externalServiceProviderDetail: (data) => $ajax({ url: `/drsp_elf/external_service_provider/${data.id}`, method: 'GET' }),
}