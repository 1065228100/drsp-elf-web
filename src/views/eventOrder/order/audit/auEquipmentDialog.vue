<!--
 * @Descripttion: 库存器材弹窗
 * @Author: hehua
 * @Date: 2023-10-27 17:39:30
 * @LastEditors: hehua
 * @LastEditTime: 2024-06-07 15:13:45
-->
<template>
  <el-dialog title="库存器材" :visible.sync="show" custom-class="contentSettingDialog" :close-on-click-modal="false"
    :lock-scroll="true" width="900px" append-to-body @close="cancel()">
    <el-form size="small" :model="params" ref="queryRef" :inline="true">
      <FormInput v-model="params.name" placeholder="请输入器材名称" />
      <el-button style="vertical-align: middle" size="small" type="primary" @click="onSearch()">查询</el-button>
    </el-form>
    <p style="padding-bottom: 10px;font-weight: bold;font-size: 16px;">当前已选择{{ selectRow.length }}条器材数据</p>
    <div style="max-height: 700px;overflow-y: auto;">
      <elf-table ref="elfTable" :column-rules="auEquipmentTableRules" :loading="tableLoading" bold-head :data="list"
        align="left" :stript="true" selection @selection-change="selectionChange" isSort :selectable="selectable">
      </elf-table>
    </div>
    <pagination :total="listTotal" :pageNo.sync="params.pageNo" :pageSize.sync="params.pageSize" @pageChange="queryList"
      padding="20px 20px 0 20px" />
    <div slot="footer" class="dialog-footer">
      <el-button size="small" @click="cancel()">取消</el-button>
      <el-button size="small" type="primary" @click="confirm()">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { FormInput } from "@/components/form"
import ElfTable from '@/components/elfTable'
import Pagination from '@/components/pagination/contentSettingStyle'
// import { auEquipmentTableRules } from "@/views/inspectionOrder/inspectionOrder/inspectionAudit/formdes.js"
import ApiSystem from '@/apis/system'

export default {
  name: '',
  components: { FormInput, ElfTable, Pagination },
  data() {
    return {
      show: false,
      serialNumberExistList: [
        { key: '有', label: '有' },
        { key: '无', label: '无' },
      ],
      params: {//信息化器材弹窗筛选入参
        pageNo: 1,
        pageSize: 10,
        name: '',
      },
      list: [],
      listTotal: 0,
      tableLoading: false,
      auEquipmentTableRules: [],//信息化器材列表
      selectRow: [],//当前选择的器材
      selectObj: {},
      selectedList: [],//外面已经选择的器材列表，通过init带进来的
      pageSzieSelectedList: [],//size重置时需要使用这个
    }
  },
  watch: {
    'params.pageSize'() {
      this.clearSelect()
    },
    'params.name'() {
      this.clearSelect()
    },
  },
  methods: {
    /// ************** 进场请求  **************
    selectable(row, index) {
      return true
    },
    //初始化
    init(selectRow) {
      this.params.pageNo = 1
      this.params.pageSize = 10
      this.selectedList = JSON.parse(JSON.stringify(selectRow))
      this.pageSzieSelectedList = JSON.parse(JSON.stringify(selectRow))
      this.show = true
      this.initselectRow()
      this.queryList()
    },
    //查找信息化器材列表
    async queryList(e) {
      this.tableLoading = true
      const res = await ApiSystem.getDictEquipmentPage(this.params)
      res.result.forEach((v, index) => {
        v.installQuantity = 1
        v.memo = ''
        v.settled = true
      })
      this.tableLoading = false
      this.list = res.result
      this.listTotal = res.total
      // 选择回显
      if (this.selectRow.length) {
        const selectRow = this.selectRow || []
        const ids = selectRow.map(i => i.id)
        this.$nextTick(() => {
          this.list.forEach((v, index) => {
            ids.includes(v.id) && this.$refs.elfTable.toggleRowSelection(v, true)
          })
        })
      }
    },
    clearSelect() {
      this.selectRow = []
      this.selectObj = {}
      this.selectedList = [...this.pageSzieSelectedList]
      this.initselectRow()
    },
    selectionChange(e) {
      const ids = e.map(i => i.id)
      this.selectedList.forEach((v, index) => {
        ids.includes(v.id) && this.selectedList.splice(index, 1)
      })
      this.selectObj[this.params.pageNo] = e
      this.initselectRow()
    },
    //统计出selectRow所有已选择的
    initselectRow() {
      const selectRow = []
      for (const i in this.selectObj) {
        selectRow.push(...this.selectObj[i])
      }
      const ids = selectRow.map(i => i.id)
      this.selectedList.forEach(v => {
        if (ids.includes(v.id)) { }
        !ids.includes(v.id) && selectRow.push(v)
      })
      this.selectRow = selectRow

    },
    //搜索
    onSearch() {
      this.params.pageNo = 1
      this.queryList()
    },
    //确定
    confirm() {
      this.$emit('success', this.selectRow, 'au')
      this.cancel()
    },
    // 取消
    cancel() {
      this.selectObj = {}
      this.selectRow = []
      this.params = {
        pageNo: 1,
        pageSize: 10,
        name: '',
      }
      this.show = false
      this.list.forEach(item => {
        this.$refs.elfTable.toggleRowSelection(item, false)
      })
    },
  }
}
</script>