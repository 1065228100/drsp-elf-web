/*
 * @Descripttion: 工程交付 - 基础配置
 * @Author: hehua
 * @Date: 2024-07-05 10:16:03
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-10 09:11:54
 */
import $ajax from '@/script/ajax'

export default {
  //*************************** 工程事项 *************************** */
  //查询工程事项分页列表
  getMatterTypePage: (data) => $ajax({ url: '/drsp_elf/engineering/task/type/page', method: 'post', data }),
  //查询工程事项长列表
  getMatterTypeList: (data) => $ajax({ url: '/drsp_elf/engineering/task/type/list', method: 'get', data }),
  //新增工程事项
  matterTypeCreate: (data) => $ajax({ url: '/drsp_elf/engineering/task/type/create', method: 'post', data }),
  //编辑工程事项
  matterTypeModify: (data) => $ajax({ url: '/drsp_elf/engineering/task/type/modify', method: 'post', data }),
  //工程任务类型状态切换
  matterTypeStatusChange: (data) => $ajax({ url: '/drsp_elf/engineering/task/type/status/switch', method: 'post', data }),
  //删除工程事项
  matterTypeDelete: (data) => $ajax({ url: '/drsp_elf/engineering/task/type/delete', method: 'get', data }),

  //*************************** 工程阶段 *************************** */
  //查询工程阶段分页列表
  getStageTypePage: (data) => $ajax({ url: '/drsp_elf/engineering/stage/page', method: 'post', data }),
  //查询工程阶段长列表
  getStageTypeList: (data) => $ajax({ url: '/drsp_elf/engineering/stage/list', method: 'get', data }),
  //新增工程阶段
  stageTypeCreate: (data) => $ajax({ url: '/drsp_elf/engineering/stage/create', method: 'post', data }),
  //编辑工程阶段
  stageTypeModify: (data) => $ajax({ url: '/drsp_elf/engineering/stage/modify', method: 'post', data }),
  //工程阶段类型状态切换
  stageTypeStatusChange: (data) => $ajax({ url: '/drsp_elf/engineering/stage/status/switch', method: 'post', data }),
  //删除工程阶段
  stageTypeDelete: (data) => $ajax({ url: '/drsp_elf/engineering/stage/delete', method: 'get', data }),

  //*************************** 工程类型 *************************** */
  //查询工程类型分页列表
  getTypePage: (data) => $ajax({ url: '/drsp_elf/engineering/type/page', method: 'post', data }),
  //查询工程类型长列表
  getTypeList: (data) => $ajax({ url: '/drsp_elf/engineering/type/list', method: 'get', data }),
  //新增工程类型
  typeCreate: (data) => $ajax({ url: '/drsp_elf/engineering/type/create', method: 'post', data }),
  //编辑工程类型
  typeModify: (data) => $ajax({ url: '/drsp_elf/engineering/type/modify', method: 'post', data }),
  //工程类型类型状态切换
  typeStatusChange: (data) => $ajax({ url: '/drsp_elf/engineering/type/switch', method: 'post', data }),
  //删除工程类型
  typeDelete: (data) => $ajax({ url: '/drsp_elf/engineering/type/delete', method: 'get', data }),
  //根据typeId 查询工程类型阶段列表
  getTypeStageList: (data) => $ajax({ url: '/drsp_elf/engineering/type/stage/list', method: 'get', data }),
  //批量创建工程阶段任务类型
  stageTaskTypeCreate: (data) => $ajax({ url: '/drsp_elf/engineering/type/stage/task/type/create/batch', method: 'post', data }),
}