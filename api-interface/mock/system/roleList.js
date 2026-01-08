/**
 * 角色列表
 *
 * @url /system/role_list
 */

module.exports = {
  code: 0,
  msg: '121212',
  data: {
    total: 6,
    result: [
      { roleName: '管理员', roleMark: '管理监督所有的项目', roleMembers: 1, createTime: 160132334341 },
      { roleName: '维保监督员', roleMark: '负责监督维保的过程', roleMembers: 2, createTime: 160132334341 },
      {
        roleName: '质控专员',
        roleMark: '负责外包工程项目的审核、抽查、验收等',
        roleMembers: 8,
        createTime: 160132334341
      },
      { roleName: '区域经理', roleMark: '负责维保的派单、审核、验收等', roleMembers: 5, createTime: 160132334341 },
      { roleName: '工程师', roleMark: '负责维修维保', roleMembers: 14, createTime: 156012334341 },
      { roleName: '外包商', roleMark: '负责工程施工', roleMembers: 2, createTime: 160132334341 }
    ]
  }
}
