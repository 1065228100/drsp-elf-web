/*
 * @Descripttion: 
 * @Author: hehua
 * @Date: 2024-07-05 09:46:02
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-05 10:36:49
 */
import allEngineering from "./allEngineering"
import allEngineeringOrder from "./allEngineeringOrder"

export default {
  //全部工单
  ...allEngineeringOrder,
  //全部工程
  ...allEngineering,
}
