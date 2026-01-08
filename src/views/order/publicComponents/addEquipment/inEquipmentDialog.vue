<!--
 * @Descripttion: 信息化器材弹窗
 * @Author: hehua
 * @Date: 2023-10-27 17:39:30
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-01 15:31:02
-->
<template>
  <el-dialog
    title="信息化器材"
    :visible.sync="show"
    custom-class="contentSettingDialog"
    :close-on-click-modal="false"
    :lock-scroll="true"
    width="900px"
    append-to-body
    @close="cancel()"
  >
    <el-form size="small" :model="params" ref="queryRef" :inline="true">
      <!-- 2024-03-07根据需求新增器材名称模糊搜索 -->
      <FormInput v-model="params.equipmentName" placeholder="请输入器材名称" />
      <FormInput v-model="params.brand" placeholder="请输入品牌" />
      <FormInput v-model="params.modelNumber" placeholder="请输入型号" />
      <!-- 2024-03-07根据需求关闭此表头 -->
      <!-- <FormSelect v-model="params.serialNumberExist" :options="serialNumberExistList" placeholder="是否有序列号" /> -->
      <el-button style="vertical-align: middle" size="small" type="primary" @click="onSearch()">查询</el-button>
    </el-form>
    <p style="padding-bottom: 10px; font-weight: bold; font-size: 16px">当前已选择{{ selectRow.length }}条器材数据</p>
    <div style="max-height: 700px; overflow-y: auto">
      <elf-table
        ref="elfTable"
        :column-rules="inEquipmentTableRules"
        :loading="tableLoading"
        bold-head
        :data="list"
        align="left"
        :stript="true"
        selection
        @selection-change="selectionChange"
        isSort
        :selectable="selectable"
      >
        <template slot="storeQuantity" slot-scope="{ row }">
          <span v-if="row.storeQuantity > 0">{{ row.storeQuantity }}</span>
          <span v-else style="color: red">暂无库存</span>
        </template>
      </elf-table>
    </div>
    <pagination
      :total="listTotal"
      :pageNo.sync="params.pageNo"
      :pageSize.sync="params.pageSize"
      @pageChange="queryList"
      padding="20px 20px 0 20px"
    />
    <div slot="footer" class="dialog-footer">
      <el-button size="small" @click="cancel()">取消</el-button>
      <el-button size="small" type="primary" @click="confirm()">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { FormSelect, FormInput } from '@/components/form'
import ElfTable from '@/components/elfTable'
import Pagination from '@/components/pagination/contentSettingStyle'
import { inEquipmentTableRules } from './formdes.js'
import ApiOrder from '@/apis/order'

export default {
  name: '',
  components: { FormSelect, FormInput, ElfTable, Pagination },
  data() {
    return {
      show: false,
      serialNumberExistList: [
        { key: '有', label: '有' },
        { key: '无', label: '无' }
      ],
      params: {
        //信息化器材弹窗筛选入参
        pageNo: 1,
        pageSize: 10,
        projectCode: '',
        equipmentName: '',
        brand: '',
        modelNumber: '',
        storeFilter: true
      },
      list: [],
      listTotal: 0,
      tableLoading: false,
      inEquipmentTableRules, //信息化器材列表
      selectRow: [], //当前选择的器材
      selectObj: {},
      selectAllList: [], //当前搜索的全部list，已选择的会在对象中加上check true
      selectedList: [], //外面已经选择的器材列表，通过init带进来的
      pageSzieSelectedList: [] //size重置时需要使用这个
    }
  },
  watch: {
    'params.pageSize'() {
      this.clearSelect()
    },
    'params.brand'() {
      this.clearSelect()
    },
    'params.modelNumber'() {
      this.clearSelect()
    },
    'params.serialNumberExist'() {
      this.clearSelect()
    }
  },
  methods: {
    selectable(row, index) {
      return row.storeQuantity > 0
    },
    /// ************** 进场请求  **************
    //初始化
    init(selectRow, projectCode, orderNo) {
      this.params.orderNo = orderNo
      this.params.projectCode = projectCode
      this.params.pageNo = 1
      this.params.pageSize = 10
      this.selectedList = JSON.parse(JSON.stringify(selectRow))
      this.pageSzieSelectedList = JSON.parse(JSON.stringify(selectRow))
      this.show = true
      this.initselectRow()
      this.queryList()
    },
    clearSelect() {
      this.selectRow = []
      this.selectAllList = []
      this.selectedList = [...this.pageSzieSelectedList]
      this.initselectRow()
    },
    //查找信息化器材列表
    async queryList(e) {
      this.tableLoading = true
      const res = await ApiOrder.getInformatizationEquipmentPage({
        ...this.params,
        orderNo: this.$route.query.orderNo
      })
      res.result.forEach((v, index) => {
        v.installQuantity = 0
        v.memo = ''
        v.unit = v.measureUnit
        v.id = v.id || v.identity
        v.check = false
        v.settled = true
      })
      this.list = res.result
      this.tableLoading = false
      this.listTotal = res.total
      // 选择回显
      if (this.selectRow.length) {
        const selectRow = this.selectRow || []
        const ids = selectRow.map((i) => i.id)
        this.list.forEach((v) => {
          if (ids.includes(v.id)) v.check = true
        })
        this.selectAllList = this.mergedAndDeduped(this.selectAllList, this.list)
        this.$nextTick(() => {
          this.list.forEach((v, index) => {
            if (ids.includes(v.id)) this.$refs.elfTable.toggleRowSelection(v, true)
          })
        })
      }
    },
    //合并数组且去重
    mergedAndDeduped(newArray, oldArray) {
      const mergedArray = [...newArray, ...oldArray].reduce((accumulator, current) => {
        const index = accumulator.findIndex((item) => item.id === current.id)
        index !== -1 && accumulator.splice(index, 1)
        accumulator.push(current)
        return accumulator
      }, [])
      return mergedArray
    },
    selectionChange(e) {
      const ids = e.map((i) => i.id)
      this.list.forEach((item) => {
        item.check = ids.includes(item.id)
      })
      this.selectedList.forEach((item, index) => {
        ids.includes(item.id) && this.selectedList.splice(index, 1)
      })
      this.selectAllList = this.mergedAndDeduped(this.selectAllList, this.list)
      this.initselectRow()
    },
    //统计出selectRow所有已选择的
    initselectRow() {
      const selectRow = []
      this.selectAllList.forEach((item, index) => {
        item.check && selectRow.push(item)
      })
      const ids = selectRow.map((i) => i.id)
      this.selectedList.forEach((item) => {
        if (ids.includes(item.id)) {
        }
        !ids.includes(item.id) && selectRow.push(item)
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
      this.$emit('success', this.selectRow, 'in')
      this.cancel()
    },
    // 取消
    cancel() {
      this.selectAllList = []
      this.selectRow = []
      this.params = {
        pageNo: 1,
        pageSize: 10,
        projectCode: '',
        equipmentName: '',
        brand: '',
        modelNumber: '',
        storeFilter: true
      }
      this.show = false
      this.list.forEach((item) => {
        this.$refs.elfTable.toggleRowSelection(item, false)
      })
    }
  }
}
</script>
