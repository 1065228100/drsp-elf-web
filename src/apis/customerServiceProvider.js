import $ajax from './../script/ajax'
export default {
  // 分页查询客户
  customerServiceProviderPage: (data) => {
    return $ajax({ url: '/drsp_elf/customer_service_provider/page', method: 'POST', data: data || {}, type: 'body' })
  },
  // 查询客户详情
  customerServiceProviderDetail: (params) => {
    return $ajax({ url: `/drsp_elf/customer_service_provider/${params.id}`, method: 'GET', data: params })
  },
  // 分页查询客户分配的机构
  customerServiceProviderOrgPage: (data) => {
    return $ajax({
      url: `/drsp_elf/customer_service_provider/org/page`,
      method: 'POST',
      type: 'body',
      data: data || {}
    })
  },
  // 导出客户
  customerServiceProviderExport(data) {
    return $ajax({ url: '/drsp_elf/customer_service_provider/export', method: 'POST', type: 'body', data: data || {} })
  },
  // 新增
  customerServiceProviderCreate(data) {
    return $ajax({ url: '/drsp_elf/customer_service_provider/create', method: 'POST', type: 'body', data: data || {} })
  },
  // 修改
  customerServiceProviderUpdate(data) {
    return $ajax({ url: '/drsp_elf/customer_service_provider/update', method: 'POST', type: 'body', data: data || {} })
  },
  // 删除
  customerServiceProviderDelete(data) {
    return $ajax({ url: '/drsp_elf/customer_service_provider/delete', method: 'DELETE', type: 'query', data: data })
  }
}
