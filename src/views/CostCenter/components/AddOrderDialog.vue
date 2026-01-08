<!--
 * @Author: JPF 
 * @Date: 2024-11-15 08:54:14
 * @LastEditors: JPF 
 * @LastEditTime: 2024-11-20 13:04:06
 * @Description: 收款单详情-添加工单-选择需要收款的维修/工程 工单
-->
<template>
  <el-dialog
    title="选择需要收款的维修工单"
    custom-class="contentSettingDialog"
    :visible.sync="dialogVisible"
    width="1000px"
    :before-close="handleClose"
  >
    <!-- 查询表单 -->
    <el-form size="mini" :inline="true" :model="listQuery" class="form-inline">
      <el-form-item label="">
        <!-- <el-input v-model="listQuery.name" placeholder="请选择客户商机构"></el-input> -->
        <provider-select
          v-model="listQuery.providerId"
          placeholder="请选择客户服务站"
          ref="providerSelect"
          @change="changeProvider"
        />
      </el-form-item>

      <el-form-item label="">
        <customer-select
          v-model="listQuery.customerId"
          is-current
          @change="changeCustomer"
          placeholder="请选择客户商"
        />
      </el-form-item>
      <el-form-item label="">
        <el-input v-model="listQuery.orderNo" placeholder="请输入工单编号"></el-input>
      </el-form-item>
      <el-form-item label="">
        <el-form-item label="">
          <el-date-picker
            style="width: 210px"
            v-model="listQuery.date"
            type="daterange"
            range-separator="~"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd"
          />
        </el-form-item>
        <el-select v-model="listQuery.sceneId" placeholder="请选择服务场景">
          <el-option v-for="item in serviceSceneList" :key="item.value" :label="item.label" :value="item.value">
          </el-option>
        </el-select>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" @click="onSearch">查询</el-button>
        <el-button @click="onReset">重置</el-button>
      </el-form-item>
    </el-form>
    <div class="fec" style="padding-bottom: 10px">
      <span style="padding-right: 10px">包含下级</span>
      <el-switch style="padding-right: 10px" v-model="listQuery.includeChildAll" @change="onSearch" />
    </div>
    <!-- 查询表单 -->

    <!-- 表格数据 -->
    <el-table
      v-loading="tableLoading"
      ref="multipleTable"
      :data="tableData"
      tooltip-effect="dark"
      style="width: 100%"
      height="400"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" fixed="left" :selectable="checkSelectSet" width="55"> </el-table-column>
      <el-table-column prop="orderNo" label="工单编号" min-width="150" show-overflow-tooltip></el-table-column>
      <el-table-column prop="amount" label="结算金额(元)" min-width="150" show-overflow-tooltip></el-table-column>
      <el-table-column prop="customerName" label="网点名称" min-width="150" show-overflow-tooltip></el-table-column>
      <el-table-column prop="orderType" label="类型" min-width="150" show-overflow-tooltip>
        <template slot-scope="scope">{{ scope.row.orderType | orderTypeFilter }}</template>
      </el-table-column>
      <el-table-column prop="sceneName" label="服务场景" min-width="150" show-overflow-tooltip></el-table-column>
      <el-table-column prop="serviceOverview" label="概要" min-width="150" show-overflow-tooltip></el-table-column>
      <el-table-column prop="providerName" label="服务站" min-width="150" show-overflow-tooltip></el-table-column>
      <el-table-column prop="engineerName" label="工程师" min-width="150" show-overflow-tooltip></el-table-column>
      <el-table-column prop="orderFinishTime" label="完工时间" min-width="150" show-overflow-tooltip>
        <template slot-scope="scope">
          {{ scope.row.orderFinishTime | formatDateFilter }}
        </template>
      </el-table-column>
    </el-table>
    <div class="text">
      已选工单数量：{{ selectedOrderCount }} ; 工单结算额：<span>{{ selectedOrderAmount }}</span>
    </div>

    <div slot="footer" class="dialog-footer">
      <el-button size="small" @click="reasonCancel">取消</el-button>
      <el-button size="small" :loading="reasonLoading" type="primary" @click="reasonConfirm">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import dayjs from 'dayjs'
import ApiBaseInfo from '@/apis/baseInfo'
import ApiServiceProvider from '@/apis/serviceProvider'
import ApiSystem from '@/apis/system'
import { settlementReceiptOrderList } from '@/apis/settlementCenter'
import CustomerSelect from '@/components/customerSelect/index'
import ProviderSelect from '@/components/providerSelect/index'
export default {
  name: 'AddOrderDialog',
  components: { CustomerSelect, ProviderSelect },
  props: {
    dialogVisible: false,
    reasonLoading: false,
    formObj: {
      type: Object,
      default: () => {
        return {}
      }
    },

    selectedOrderList: {
      type: Array,
      default: () => {
        return []
      }
    },
    orderType: {
      // 订单类型  1-维修单、2-维修单、3-巡检单、4-事项单
      type: String,
      default: '1'
    }
  },
  data() {
    return {
      tableData: [],
      detailRequests: [],
      tableLoading: false,
      listQuery: {
        receiptId: this.$route.query.receiptId
      },
      serviceSceneList: [] // 服务场景列表
    }
  },
  computed: {
    // 已选择订单总数
    selectedOrderCount() {
      const detailRequestCount = (this.detailRequests && this.detailRequests.length) || 0
      const deviceTypeCount = (this.selectedOrderList && this.selectedOrderList.length) || 0
      return detailRequestCount + deviceTypeCount
    },
    // 已选择订单总金额
    selectedOrderAmount() {
      const list = [...this.selectedOrderList, ...this.detailRequests]
      const allAmount = list.reduce((total, item) => {
        return total + item.amount || 0
      }, 0)
      return this.turnToRightNumber(allAmount)
    }
  },
  filters: {
    // 订单类型
    orderTypeFilter(val) {
      // 1-维修单、2-维修单、3-巡检单、4-事项单
      switch (val) {
        case 1:
          return '维修单'
        case 2:
          return '工程单'
        case 3:
          return '巡检单'
        case 4:
          return '事项单'
        default:
          return '--'
      }
    },
    // 时间格式化
    formatDateFilter(val) {
      return val ? dayjs(+val).format('YYYY-MM-DD HH:mm:ss') : '--'
    }
  },
  watch: {
    orderType() {
      this.getTableList()
    }
  },
  created() {
    this.getTableList()
    this.queryServiceSceneList() // 获取服务场景list
  },
  methods: {
    // 切换机构范围
    changeCustomer() {},
    // 切换服务站
    changeProvider(id) {
      // console.log(id)
      // console.log(this.listQuery)
    },
    //保留两位小数
    turnToRightNumber(x) {
      if (isNaN(x)) return 0
      return Math.round(+x * 100) / 100
    },
    // 获取服务场景list
    async queryServiceSceneList() {
      try {
        const res = await ApiBaseInfo.serviceSceneListAPI()
        this.serviceSceneList = res.map((item) => {
          return {
            label: item.sceneName,
            value: item.id
          }
        })
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 重置
    onReset() {
      console.log('onReset')
    },
    // 查询
    onSearch() {
      console.log('onSearch')
      this.getTableList()
    },
    toggleSelection(rows) {
      // 检查输入是否有效
      if (!this.$refs.multipleTable) {
        return
      }

      if (rows) {
        rows.forEach((row) => {
          // 查找对应项的索引
          const index = this.tableData.findIndex((item) => item.orderNo === row.orderNo)

          // 处理找不到对应项的情况
          if (index === -1) {
            console.warn(`Item with sxCode ${row.sxCode} not found in tableData`)
            return
          }

          this.tableData[index].disabled = true
        })
      } else {
        this.$refs.multipleTable.clearSelection()
      }
    },
    handleSelectionChange(val) {
      this.detailRequests = val
    },
    handleClose() {
      this.$emit('update:dialogVisible', false)
    },
    reasonCancel() {
      this.$emit('update:dialogVisible', false)
    },
    async reasonConfirm() {
      console.log(this.detailRequests)
      try {
        // const detailRequests = this.detailRequests.map((item) => {
        //   return {
        //     memo: item.enumDesc,
        //     groupName: item.enumName,
        //     groupCode: item.enumValue
        //   }
        // })
        // await ApiSystem.AddGroupCreateAPI(detailRequests)
        // this.$message.success('添加成功')
        // this.$emit('close')
        this.$emit('update:dialogVisible', false)
        this.$emit('success', this.detailRequests)
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    async getTableList() {
      try {
        this.tableLoading = true
        const params = {
          ...this.listQuery,
          beginTime: (this.listQuery.date && this.listQuery.date.at(0)) || '',
          endTime: (this.listQuery.date && this.listQuery.date.at(-1)) || '',
          orderType: this.orderType
        }
        const res = await settlementReceiptOrderList(params)
        this.tableData = res
        this.toggleSelection(this.selectedOrderList)
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.tableLoading = false
      }
    },
    // 禁用已经选择的
    checkSelectSet(row, index) {
      return !row.disabled
    }
  }
}
</script>

<style scoped lang="less">
.text {
  margin: 10px;
  font-size: 16px;
  span {
    color: #ff6600;
  }
}
</style>
