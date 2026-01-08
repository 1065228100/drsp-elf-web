import $ajax from './../script/ajax'
import { dataCockpit } from '../config/apis'
export default {
  orderCustomerTrendAPI: (data, options) => {
    return $ajax(Object.assign({ ...dataCockpit.orderCustomerTrendAPI, data }, options))
  },
  customerRankingListAPI: (data, options) => {
    return $ajax(Object.assign({ ...dataCockpit.customerRankingListAPI, data }, options))
  },
  allCustomerOrderListAPI: (data, options) => {
    return $ajax(Object.assign({ ...dataCockpit.allCustomerOrderListAPI, data }, options))
  },
  orderFinishStatisticsAPI: (data, options) => {
    return $ajax(Object.assign({ ...dataCockpit.orderFinishStatisticsAPI, data }, options))
  },
  equipmentRepairOverviewAPI: (data, options) => {
    return $ajax(Object.assign({ ...dataCockpit.equipmentRepairOverviewAPI, data }, options))
  },
  equipmentRepairListAPI: (data, options) => {
    return $ajax(Object.assign({ ...dataCockpit.equipmentRepairListAPI, data }, options))
  },
  qualityEvaluateFrequencyAPI: (data, options) => {
    return $ajax(Object.assign({ ...dataCockpit.qualityEvaluateFrequencyAPI, data }, options))
  },
  qualityEvaluateKeywordAPI: (data, options) => {
    return $ajax(Object.assign({ ...dataCockpit.qualityEvaluateKeywordAPI, data }, options))
  },
  timeoutOverviewAPI: (data, options) => {
    return $ajax(Object.assign({ ...dataCockpit.timeoutOverviewAPI, data }, options))
  },
  providerRatioAPI: (data, options) => {
    return $ajax(Object.assign({ ...dataCockpit.providerRatioAPI, data }, options))
  },
  providerFreqAPI: (data, options) => {
    return $ajax(Object.assign({ ...dataCockpit.providerFreqAPI, data }, options))
  },
  providerOverviewAPI: (data, options) => {
    return $ajax(Object.assign({ ...dataCockpit.providerOverviewAPI, data }, options))
  },
  providerOrderTrendAPI: (data, options) => {
    return $ajax(Object.assign({ ...dataCockpit.providerOrderTrendAPI, data }, options))
  },
  providerOrderRatioAPI: (data, options) => {
    return $ajax(Object.assign({ ...dataCockpit.providerOrderRatioAPI, data }, options))
  },
  qualityEvaluateExponentAPI: (data, options) => {
    return $ajax(Object.assign({ ...dataCockpit.qualityEvaluateExponentAPI, data }, options))
  },
  listWithTenantAPI: (data, options) => {
    return $ajax(Object.assign({ ...dataCockpit.listWithTenantAPI, data }, options))
  },
  employeeOrgTreeAPI: (data, options) => {
    return $ajax(Object.assign({ ...dataCockpit.employeeOrgTreeAPI, data }, options))
  },
}
