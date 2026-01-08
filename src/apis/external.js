import $ajax from './../script/ajax'

export default {
  /**
   * @author: hm, 4/12/21
   * des: 获取外来服务商关联的银行机构信息列表
   */
  customerList(params) {
    return $ajax({ url: '/drsp_elf/customer/list', method: 'GET', type: 'query', data: params })
  },

  /**
  *@desc：获取外来服务商关联的银行机构信息树
  *author:Wang KQ 2022/5/12
  */
  customerTree(params) {
    return $ajax({ url: '/drsp_elf/external/engineer/registration/tree', method: 'POST', type: 'query', data: params })
  },

  /**
   * @author: hm, 6/6/21
   * des: 获取工程师可预约的客户列表
   */
  engineerAvailableApproveList(params) {
    return $ajax({
      url: '/drsp_elf/external/engineer_available/customer/list',
      method: 'POST',
      type: 'query',
      data: params
    })
  },

  /**
   * @author: hm, 4/12/21
   * des:  bankClientTree 未关联
   */
  bankClientTree(params) {
    return $ajax({ url: '/drsp_elf/customer/bank/list', method: 'GET', type: 'query', data: params })
  },

  /**
   * @author: hm, 4/12/21
   * des: 服务商备案银行客户
   */
  providerArchive(params) {
    return $ajax({ url: '/drsp_elf/external/org/provider/relation', method: 'POST', type: 'body', data: params })
  },
  /**
   * @author: hm, 4/12/21
   * des: 工程师备案
   */
  engineerArchive(params) {
    return $ajax({ url: '/drsp_elf/external/engineer/registration', method: 'POST', type: 'body', data: params })
  },

  /**
   * @author: hm, 4/12/21
   * des: 工程师备案记录
   */
  engineerArchivePageList(params) {
    return $ajax({ url: '/drsp_elf/external/engineer/page', method: 'POST', type: 'body', data: params })
  },

  /**
   * @author: hm, 4/12/21
   * des: 工程师预约记录 分页
   */
  engineerApproveRecordPage(params) {
    return $ajax({ url: '/drsp_elf/external/record/page', method: 'POST', type: 'body', data: params })
  },
  /**
   * @author: hm, 6/5/21
   * des: 工程师备案列表
   */
  engineerApproveRecord(params) {
    const { id } = params
    return $ajax({ url: `/drsp_elf/external/engineer/registration/list/${id}`, method: 'POST', type: 'body', data: params })
  }
}
