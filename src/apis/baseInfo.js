import $ajax from '../script/ajax'

export default {
  // 批量设置机构审批配置
  orgApprovalConfigBatchSetting: (data) =>
    $ajax({ url: '/drsp_operation/orgApprovalConfig/batch_setting', method: 'POST', type: 'body', data: data }),
  // 获取机构审核配置信息
  orgApprovalConfigInfoWithId: (params) =>
    $ajax({ url: '/drsp_operation/orgApprovalConfig/info_with_id', method: 'GET', data: params }),
  // 设置机构审批配置
  orgApprovalConfigSetting: (data) =>
    $ajax({ url: '/drsp_operation/orgApprovalConfig/setting', method: 'POST', type: 'body', data: data }),
  // 分页查询机构审批配置
  orgApprovalConfigPage: (data) =>
    $ajax({ url: '/drsp_operation/orgApprovalConfig/page', method: 'POST', type: 'body', data: data }),
  // 角色分页
  roleList: (params) => $ajax({ url: '/drsp_operation/role/list', method: 'GET', data: params }),
  /***************2.8.1***************/
  serviceScenePageAPI: (data) => $ajax({ url: '/drsp_elf/serviceScene/page', method: 'POST', data }), //服务场景-分页查询
  serviceSceneCreateAPI: (data) => $ajax({ url: '/drsp_elf/serviceScene/create', method: 'POST', data }), //服务场景-创建
  serviceSceneUpdateAPI: (data) => $ajax({ url: '/drsp_elf/serviceScene/update', method: 'POST', data }), //服务场景-更新
  serviceSceneDeleteAPI: (data) => $ajax({ url: '/drsp_elf/serviceScene/delete', method: 'POST', data }), //服务场景-删除
  serviceSceneContentListAPI: (data) => $ajax({ url: '/drsp_elf/serviceScene/content/list', method: 'POST', data }), //服务场景内容查询
  serviceSceneContentCreateAPI: (data) => $ajax({ url: '/drsp_elf/serviceScene/content/create', method: 'POST', data }), //服务场景内容创建
  serviceSceneContentDeleteAPI: (data) => $ajax({ url: '/drsp_elf/serviceScene/content/delete', method: 'POST', data }), //服务场景内容删除
  serviceSceneListAPI: (data) => $ajax({ url: '/drsp_elf/serviceScene/list', method: 'POST', data }), //服务场景-列表查询
  serviceSceneProviderListAPI: (data) =>
    $ajax({ url: '/drsp_elf/serviceScene/list/by/provider', method: 'POST', data }), //服务场景-列表查询-智能工单
  repairStatusListAPI: (data) =>
    $ajax({ url: '/drsp_elf/customer/order/repair/home/status/stat', method: 'POST', data }) //服客户维修工单状态统计
}
