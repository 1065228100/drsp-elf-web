<!--
 * @Descripttion: 器材信息
 * @Author: hehua
 * @Date: 2024-06-04 18:00:24
 * @LastEditors: hehua
 * @LastEditTime: 2024-06-15 14:00:27
-->
<template>
  <div class="equipmentList" v-if="showPage">
    <div class="repairContainer-titleBox fbc">
      <p class="repairContainer-title">器材信息</p>
    </div>
    <el-form-item v-if="moduleConfig.includes('INFORMATIZATION')" label="选择项目：">
      <el-select
        v-model="form.projectCode"
        size="small"
        filterable
        reserve-keyword
        placeholder="请选择所属项目编号"
        :loading="remoteLoading"
        clearable
        @change="projectCodeChange"
      >
        <el-option
          v-for="item in settledNeedProjectList"
          :key="item.projectCode"
          :label="item.projectName"
          :value="item.projectCode"
        >
        </el-option>
      </el-select>
      <!-- <el-autocomplete style="width: 400px;" v-model="form.projectName" :fetch-suggestions="getSettledNeedProjectPage"
        placeholder="请输入内容" @select="projectCodeChange" clearable></el-autocomplete> -->
    </el-form-item>
    <el-form-item class="equipmentList" label="选择器材：">
      <el-button
        v-if="moduleConfig.includes('INFORMATIZATION')"
        icon="el-icon-plus"
        size="mini"
        @click="addInEquipment()"
        >信息化器材</el-button
      >
      <el-button v-if="moduleConfig.includes('EQUIPMENT')" icon="el-icon-plus" size="mini" @click="addAuEquipment()"
        >库存器材</el-button
      >
      <el-button icon="el-icon-plus" size="mini" @click="() => addBalance()">其他结算器材</el-button>
      <div style="margin-left: -70px">
        <elf-table
          ref="elfTable"
          :column-rules="auditDialogAuTableRules"
          bold-head
          :data="equipmentsList"
          align="left"
          :stript="true"
          isSort
        >
          <template slot="name" slot-scope="{ row }">
            <el-input :maxlength="64" v-if="row.type === 3" v-model="row.name"></el-input>
            <span v-else>{{ row.name || '--' }}</span>
          </template>
          <template slot="brand" slot-scope="{ row }">
            <el-input :maxlength="64" v-if="row.type === 3" v-model="row.brand"></el-input>
            <span v-else>{{ row.brand || '--' }}</span>
          </template>
          <template slot="modelNumber" slot-scope="{ row }">
            <el-input :maxlength="64" v-if="row.type === 3" v-model="row.modelNumber"></el-input>
            <span v-else>{{ row.modelNumber || '--' }}</span>
          </template>
          <template slot="unit" slot-scope="{ row }">
            <el-input :maxlength="64" v-if="row.type === 3" v-model="row.unit"></el-input>
            <span v-else>{{ row.unit || '--' }}</span>
          </template>
          <template slot="installQuantity" slot-scope="scope">
            <el-input-number
              :key="`auInstallQuantity${scope.index}`"
              v-model="scope.row.installQuantity"
              placeholder="请输入"
              :min="1"
              :max="scope.row.type === 1 ? scope.row.storeQuantity : 100000"
              step-strictly
              :step="1"
              size="mini"
              :precision="0"
              controls-position="right"
              style="width: 70px"
            >
            </el-input-number>
            <p v-if="scope.row.storeQuantity">库存：{{ scope.row.storeQuantity }}</p>
          </template>
          <template slot="settled" slot-scope="{ row }">
            <el-switch :disabled="row.type == 3" v-model="row.settled" />
          </template>
          <template slot="memo" slot-scope="{ row }">
            <el-input :maxlength="200" v-model="row.memo"></el-input>
          </template>
          <template slot="operation" slot-scope="scope">
            <el-button type="text" style="color: red" @click="deleteEquipment(scope.row)">删除</el-button>
          </template>
        </elf-table>
      </div>
    </el-form-item>
    <!-- 同步信息化 -->
    <el-form-item label="是否收费：" prop="settledNeed">
      <el-radio v-model="form.settledNeed" label="需要结算">收费</el-radio>
      <el-radio v-model="form.settledNeed" label="不需要结算">免费</el-radio>
    </el-form-item>
    <!-- 库存器材弹窗 -->
    <AuEquipmentDialog ref="auEquipmentDialog" @success="addEquipmentBack"></AuEquipmentDialog>
    <!-- 信息化器材弹窗 -->
    <InEquipmentDialog ref="inEquipmentDialog" @success="addEquipmentBack"></InEquipmentDialog>
  </div>
</template>

<script>
import AuEquipmentDialog from './auEquipmentDialog.vue'
import InEquipmentDialog from './inEquipmentDialog.vue'
import { auditDialogAuTableRules } from './formdes'
import ElfTable from '@/components/elfTable'
import ApiOrder from '@/apis/order'

export default {
  name: 'EquipmentList',
  props: {
    orderDetail: {
      type: Object,
      default: () => {
        return {}
      }
    },
    moduleConfig: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  components: { AuEquipmentDialog, InEquipmentDialog, ElfTable },
  data() {
    return {
      //审核窗口表单
      form: {
        projectCode: '',
        projectName: '',
        equipmentContents: [], //信息化器材列表
        auxiliaryEquipments: [], //库存器材列表
        otherSettleEquipments: [], //结算器材列表
        settledNeed: '需要结算'
      },
      auditDialogAuTableRules,
      settledNeedProjectList: [], //信息化项目列表
      remoteLoading: false
    }
  },
  computed: {
    // 当该服务商配置了信息化器材或库存器材时，才会显示该页面
    showPage() {
      const hasEquipment = this.moduleConfig && this.moduleConfig.includes('EQUIPMENT')
      const hasInform = this.moduleConfig && this.moduleConfig.includes('INFORMATIZATION')
      return hasInform || hasEquipment
    },
    //信息化器材+库存器材+结算器材 的器材列表
    equipmentsList() {
      const { equipmentContents, auxiliaryEquipments, otherSettleEquipments } = this.form
      equipmentContents.forEach((v, i) => {
        v.type = 1
        v.index = i
        v.name = v.equipmentName || null
      })
      auxiliaryEquipments.forEach((v, i) => {
        v.type = 2
        v.index = i
      })
      otherSettleEquipments.forEach((v, i) => {
        v.type = 3
        v.index = i
      })
      return [...equipmentContents, ...auxiliaryEquipments, ...otherSettleEquipments]
    },
    // 是否禁用同步信息化
    disabledSettledNeed() {
      const { equipmentContents } = this.form
      if (equipmentContents && !!equipmentContents.length) {
        this.form.settledNeed = '需要结算'
      }
      return equipmentContents && !!equipmentContents.length
    }
  },
  created() {},
  methods: {
    ///*************** 1. 进场请求 ***************
    //1.1初始化入参（由父级获取detail时调用该方法，传参给该组件）
    initParams(orderDetail) {
      const {
        moduleConfig,
        equipmentContents,
        auxiliaryEquipments,
        otherSettleEquipments,
        projectCode,
        projectName,
        settledNeed
      } = orderDetail
      if (moduleConfig.includes('INFORMATIZATION')) {
        this.form.projectCode = projectCode
        this.form.projectName = projectName
        this.form.settledNeed = settledNeed
        this.getSettledNeedProjectPage()
      }
      // 若存在信息化器材列表，需要带入
      if (equipmentContents && equipmentContents.length) {
        equipmentContents.forEach((v) => {
          v.unit = v.measureUnit
          v.id = v.id || v.identity
          v.memo = v.memo || ''
        })
        this.form.equipmentIds = equipmentContents.map((i) => i.identity)
        this.form.equipmentContents = equipmentContents
      }
      //根据库存器材列表，若有则填充
      if (auxiliaryEquipments && auxiliaryEquipments.length) {
        auxiliaryEquipments.forEach((v) => {
          v.id = v.auxiliaryEquipmentId
          v.memo = v.memo || ''
        })
        this.form.auxiliaryIds = auxiliaryEquipments.map((i) => i.auxiliaryEquipmentId)
        this.form.auxiliaryEquipments = auxiliaryEquipments
      }
      //根据其他结算器材列表，若有则填充
      if (otherSettleEquipments && otherSettleEquipments.length) {
        otherSettleEquipments.forEach((v) => {
          // v.id = v.auxiliaryEquipmentId
          v.memo = v.memo || ''
        })
        this.form.otherSettleEquipments = otherSettleEquipments
      }
    },
    //1.1 进场请求 - 获取信息化项目分页列表
    async getSettledNeedProjectPage(projectName, pageNo) {
      try {
        pageNo = pageNo || 1
        this.remoteLoading = true
        const res = await ApiOrder.getInformatizationProjectPage({
          pageNo,
          pageSize: 100,
          projectName: projectName || ''
        })
        this.settledNeedProjectList = [...this.settledNeedProjectList, ...(res.result || [])]
        this.remoteLoading = false
        if (this.settledNeedProjectList.length < res.total) {
          this.getSettledNeedProjectPage(projectName, pageNo + 1)
        }
      } catch (err) {
        // err.errMsg && this.$message.error(err.errMsg)
        this.remoteLoading = false
        this.settledNeedProjectList = []
      }
    },
    ///*************** 表单事件 ***************
    //表单事件 - 项目确认事件
    projectCodeChange(e) {
      const _arr = this.settledNeedProjectList.find((i) => i.projectCode === e)
      this.form.projectName = !!_arr ? _arr.projectName : ''
      this.form.equipmentContents = []
    },
    //表单事件 - 打开添加库存器材弹窗
    addAuEquipment() {
      this.$refs.auEquipmentDialog.init(this.form.auxiliaryEquipments)
    },
    //表单事件 - 打开添加信息化器材弹窗
    addInEquipment() {
      if (!this.form.projectCode) return this.$message.error('请先选择所属项目')
      this.$refs.inEquipmentDialog.init(this.form.equipmentContents, this.form.projectCode, this.orderNo)
    },
    //表单事件 - 增加结算器材项
    addBalance() {
      this.form.otherSettleEquipments.push({ type: 3, settled: true })
    },
    //删除器材
    deleteEquipment(row) {
      if (row.type === 1) {
        this.form.equipmentContents.splice(row.index, 1)
      } else if (row.type === 2) {
        this.form.auxiliaryEquipments.splice(row.index, 1)
      } else {
        this.form.otherSettleEquipments.splice(row.index, 1)
      }
    },
    //添加器材弹窗选择回调
    addEquipmentBack(result, type) {
      result = JSON.parse(JSON.stringify(result))
      const numArr = {}
      const memoArr = {}
      const settledArr = {}
      if (type === 'in') {
        this.form.equipmentContents.forEach((item) => {
          numArr[item.id] = item.installQuantity
          memoArr[item.id] = item.memo
          settledArr[item.id] = item.settled
        })
        // 筛选出新增的器材列表,根据新列表和旧列表长度对比，取决于哪个长就去短的里面晒
        const resIds = result.map((v) => v.id)
        const equIds = this.form.equipmentContents.map((v) => v.id)
        if (resIds.length > equIds.length) {
          const _result = result.filter((v) => !equIds.includes(v.id))
          this.form.equipmentContents = [...this.form.equipmentContents, ..._result]
        } else if ((resIds.length = equIds.length)) {
          this.form.equipmentContents = [...result]
        } else {
          this.form.equipmentContents = this.form.equipmentContents.filter((v) => resIds.includes(v.id))
        }
        // 给器材列表补数据
        this.form.equipmentContents.forEach((item, index) => {
          item.installQuantity = numArr[item.id] || item.installQuantity
          item.memo = memoArr[item.id] || item.memo
          item.settled = typeof settledArr[item.id] === 'boolean' ? settledArr[item.id] : item.settled
        })
      } else {
        this.form.auxiliaryEquipments.forEach((item) => {
          numArr[item.auxiliaryEquipmentId] = item.installQuantity
          memoArr[item.auxiliaryEquipmentId] = item.memo
          settledArr[item.auxiliaryEquipmentId] = item.settled
        })
        // 筛选出新增的器材列表,根据新列表和旧列表长度对比，取决于哪个长就去短的里面晒
        const resIds = result.map((v) => v.auxiliaryEquipmentId)
        const equIds = this.form.auxiliaryEquipments.map((v) => v.auxiliaryEquipmentId)
        if (resIds.length > equIds.length) {
          const _result = result.filter((v) => !equIds.includes(v.auxiliaryEquipmentId))
          this.form.auxiliaryEquipments = [...this.form.auxiliaryEquipments, ..._result]
        } else if ((resIds.length = equIds.length)) {
          this.form.auxiliaryEquipments = [...result]
        } else {
          this.form.auxiliaryEquipments = this.form.auxiliaryEquipments.filter((v) =>
            resIds.includes(v.auxiliaryEquipmentId)
          )
        }
        // 给器材列表补数据
        this.form.auxiliaryEquipments.forEach((item, index) => {
          item.installQuantity = numArr[item.id] || item.installQuantity
          item.memo = memoArr[item.id] || item.memo
          item.settled = typeof settledArr[item.id] === 'boolean' ? settledArr[item.id] : item.settled
        })
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.equipmentList {
  margin-top: 18px;
  // background: #ffffff;
  // box-shadow: 0px 2px 10px 0px rgba(12, 31, 80, 0.08);
  // border-radius: 4px;
  // padding-right: 20px;
  // padding-bottom: 10px;

  .maintainInfo--container {
    // border-left: 1px solid #e6eaef;
  }

  .info--container {
    margin-top: 25px;
  }

  .repairContainer-titleBox {
    padding: 20px 0;
    margin: 0 20px;
    padding-left: 7px;
    // border-bottom: 1px solid #E6EAEF;

    .repairContainer-title {
      width: 72px;
      height: 25px;
      font-weight: 600;
      font-size: 18px;
      color: rgba(0, 0, 0, 0.9);
      line-height: 25px;
      text-align: left;
      font-style: normal;
      position: relative;

      &::after {
        position: absolute;
        top: 5px;
        left: -10px;
        content: '';
        width: 4px;
        height: 16px;
        background-color: #317dff;
      }
    }
  }
}
</style>
