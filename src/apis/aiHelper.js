/*
 * @Descripttion: 统计分析相关接口
 * @Author: hehua
 * @Date: 2023-08-04 11:16:37
 * @LastEditors: hehua
 * @LastEditTime: 2023-08-07 14:49:28
 */
import $ajax from '../script/ajax'

export default {
  //des: 绩效管理相关接口
  getKnowledgeBaseChat(params) {
    params.isHelper = true
    return $ajax({ url: '/chat/knowledge_base_chat', method: 'POST', data: params })
  }
}
