<template>
  <div class="repair-dispatch-component" v-loading="loading">
    <!--  维修单派单弹窗  -->
    <el-form size="small" label-width="90px" inline>
      <el-form-item label="服务站点：">
        <provider-select
          :disabled="['engineering', 'inspection'].includes(type)"
          v-model="providerId"
          :clearable="false"
          is-full-tree
        />
      </el-form-item>
      <el-form-item label="工程师名称：">
        <el-input v-model="inputKey" placeholder="请输入姓名、手机号" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="queryEngineerList">查询</el-button>
      </el-form-item>
    </el-form>
    <elf-table
      :data="list"
      selection
      :selection-mode="selectionMode"
      :column-rules="tableRules"
      align="left"
      bold-head
      @selection-change="onSelectionChange"
      ref="repairEngineerTable"
    >
      <template slot-scope="scope" slot="charge">
        <el-radio v-model="chargeUserNo" @change="changeCharge(scope.row)" :label="scope.row.userNo">选择</el-radio>
      </template>
    </elf-table>
    <p class="had-selection-line">已选{{ hadSelectEngineer }}，共{{ sectionList.length }}人</p>
    <div class="option-line fec">
      <slot v-bind:params="{ selectedEngineer: sectionList, chargeUserNo: chargeUserNo }">
        <el-button size="small" @click="$emit('cancel')">取消</el-button>
        <el-button size="small" @click="tapDispatch" :loading="tapLoading" type="primary">确认派单</el-button>
      </slot>
    </div>
  </div>
</template>

<script>
import ProviderSelect from '@/components/providerSelect/index'
import ElfTable from '@/components/elfTable/index'
import ApiEngineer from '@/apis/engineer'
import ApiOrder from '@/apis/order'

const tableRules = [
  { label: '工程师姓名', prop: 'name' },
  { label: '联系电话', prop: 'phone' },
  { label: '所属站点', prop: 'providerName' },
  { label: '已结工单', prop: 'finishNum' },
  { label: '待接工单', prop: 'readyAcceptNum' },
  { label: '设为负责人', prop: 'charge', slot: true }
]
export default {
  name: 'repairDispatch',
  components: { ElfTable, ProviderSelect },
  data() {
    return {
      providerId: '',
      providerIdAfterSearch: '',
      inputKey: '',
      list: [],
      loading: false,
      tapLoading: false,
      tableRules,
      chargeUserNo: '',
      sectionList: []
    }
  },
  computed: {
    hadSelectEngineer() {
      return this.sectionList.map((item) => item.name).join('、')
    }
  },
  props: {
    orderNo: {
      type: String,
      required: true
    },
    defaultProviderId: String,
    isEdit: Boolean,
    type: String,
    acceptSkipFlag: {
      type: Boolean,
      default: false
    },
    selectionMode: {
      type: String,
      default: 'multiple',
      validator: (val) => ['single', 'multiple'].includes(val)
    }
  },
  mounted() {
    this.defaultProviderId && (this.providerId = this.defaultProviderId)
    this.queryEngineerList()
  },
  methods: {
    queryEngineerList() {
      this.loading = true
      this.list = []
      this.providerIdAfterSearch = this.providerId
      ApiEngineer.engineerRecommend({
        orderNo: this.orderNo,
        inputKey: this.inputKey,
        providerId: this.providerId
      })
        .then((res) => {
          this.list = res.result
          if (this.isEdit) {
            this.queryOrderEngineers()
          } else {
            this.loading = false
          }
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    queryOrderEngineers() {
      ApiOrder.orderEngineers({ orderNo: this.orderNo, dispatchOnly: true })
        .then((response) => {
          const userNos = response.result.map((item) => item.userNo)
          const section = this.list.filter((item) => userNos.indexOf(item.userNo) !== -1)
          this.initSelection(section)
          this.chargeUserNo = ''
          response.result.forEach((item) => {
            item.owner && (this.chargeUserNo = item.userNo)
          })
          this.loading = false
        })
        .catch((err) => {
          this.$log.error(err)
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    changeCharge(row) {
      if (!this.sectionList.includes(row)) {
        this.$refs['repairEngineerTable'].toggleRowSelection(row)
        // this.sectionList.push(row)
      }
    },
    /**
     * @author: huimingchen, 2020-06-18
     * des: 派单  判断是否是改派
     */
    tapDispatch() {
      let engineerUserNos = this.sectionList.map((item) => item.userNo)
      let ownerInfo = this.list.find((x) => {
        return x.userNo == this.chargeUserNo
      })
      if (!ownerInfo) {
        this.$message.error('请先选择负责人')
        return
      }
      this.loading = true
      const queryParams = {
        providerId: this.providerIdAfterSearch,
        engineerUserNos,
        ownerUserNo: this.chargeUserNo,
        orderNo: this.orderNo,
        ownerUserName: ownerInfo.name,
        ownerUserTel: ownerInfo.phone,
        acceptSkipFlag: this.acceptSkipFlag
      }
      const queryPromise = this.isEdit ? ApiOrder.orderPublicReDispatch : ApiOrder.orderPublicDispatch
      this.tapLoading = true
      queryPromise(queryParams)
        .then(() => {
          this.loading = false
          this.tapLoading = false
          this.$message.success(this.isEdit ? '改派成功' : '派单成功')
          this.$emit('success')
        })
        .catch((err) => {
          this.loading = false
          this.tapLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    initSelection(rows) {
      this.sectionList = []
      rows.forEach((row) => {
        if (!this.sectionList.includes(row)) {
          this.$refs['repairEngineerTable'].toggleRowSelection(row)
        }
      })
    },
    onSelectionChange(section) {
      this.sectionList = section
      console.log('this.sectionList: ', this.sectionList)
      // this.chargeUserNo
      console.log('this.chargeUserNo: ', this.chargeUserNo)
      let sectionListIds = this.sectionList.map((x) => {
        return x.userNo
      })
      if (!sectionListIds.includes(this.chargeUserNo)) {
        this.chargeUserNo = null
      }
    }
  }
}
</script>

<style scoped lang="scss">
.repair-dispatch-component {
  .had-selection-line {
    padding: 15px 0;
    text-indent: 15px;
    color: #666;
  }

  .option-line {
    border-top: 1px solid #e8e8e8;
    padding: 10px 0 0;
    text-align: center;
  }
}
</style>
