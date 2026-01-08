import $ajax from './../script/ajax'
import { org } from '../config/apis'

export default {
  orgStations: (params, options) => {
    return $ajax(Object.assign({ ...org.orgStations, data: params }, options))
  },
  clientStations: (params, options) => {
    return $ajax(Object.assign({ ...org.clientStations, data: params }, options))
  }
}
