<template>
  <div class="project-material-component" v-cLoading="loading">
    <div class="project-material-inspect">
      <div class="module-title">
        <span>材料监管</span>
        <div class="operate-box">
          <el-button type="primary" size="small" @click="tapMaterial" v-if="btnPermit">
            {{
              isEntry ? '添加' : '变更'
            }}
          </el-button>
        </div>
      </div>
      <div class="module-content">
        <div class="material-entry">
          <div class="module-line">
            <span class="title">进场材料:</span>
            累计 {{ entryTotal }} 元
          </div>
          <div class="module-table">
            <elf-table :column-rules="materialEntryRules" :data="materialEntryList" bold-head align="left"
              table-size="medium">
              <template slot-scope="scope" slot="operation">
                <el-button type="text">编辑</el-button>
              </template>
            </elf-table>
          </div>
        </div>
        <div class="material-add">
          <div class="module-line">
            <span class="title">材料追加:</span>
            累计{{ addTotal }}元
          </div>
          <div class="module-table" v-if="materialAddList.length">
            <elf-table :column-rules="materialEntryRules" :data="materialAddList" bold-head align="left"
              table-size="medium">
              <template slot-scope="scope" slot="operation">
                <el-button type="text">编辑</el-button>
              </template>
            </elf-table>
          </div>
        </div>
        <div class="material-back">
          <div class="module-line">
            <span class="title">材料退回:</span>
            累计{{ reduceTotal }}元
          </div>
          <div class="module-table" v-if="materialReduceList.length">
            <elf-table :column-rules="materialEntryRules" :data="materialReduceList" bold-head align="left"
              table-size="medium">
              <template slot-scope="scope" slot="operation">
                <el-button type="text">编辑</el-button>
              </template>
            </elf-table>
          </div>
        </div>
      </div>
    </div>

    <el-dialog :title="materialTitle" :visible.sync="showDialog" width="70%" custom-class="contentSettingDialog"
      :close-on-click-modal="false">
      <project-material-edit v-if="showDialog" :is-entry="isEntry" :order-no="orderNo" @cancel="showDialog = false"
        @success="onSuccess" />
    </el-dialog>
  </div>
</template>

<script>
import Utils from '@/utils'
import ApiProject from '@/apis/project'
import ElfTable from '../../../components/elfTable/index'
import ProjectMaterialEdit from './projectMaterialEdit'
import { OrderStatus, ProjectModules, OrderStatusList } from '../../../config/enums'
//工程单材料模块
//在这里配置 状态 决定是否显示

const materialEntryRules = [
  { label: '材料名称', prop: 'name' },
  { label: '型号', prop: 'model' },
  { label: '单位', prop: 'unit' },
  { label: '数量', prop: 'amount' },
  { label: '备注', prop: 'memo' },
  { label: '操作日期', prop: 'createTime', render: (val) => Utils.timeFormat(val, 'YYYY-MM-DD') },
  { label: '操作人', prop: 'createUsername' }
  // { label: '操作', prop: 'operation', slot: true } //编辑功能暂时去掉
]

export default {
  name: 'projectMaterial',
  components: { ProjectMaterialEdit, ElfTable },
  data() {
    return {
      loading: false,
      showDialog: false,
      materialEntryRules,
      materialEntryList: [],
      materialAddList: [],
      materialReduceList: [],
      entryTotal: 0,
      addTotal: 0,
      reduceTotal: 0
    }
  },
  props: {
    orderNo: {
      type: String,
      required: true
    },
    status: { type: String, required: true }
  },
  computed: {
    isEntry() {
      return !this.materialEntryList || this.materialEntryList.length === 0
    },
    materialTitle() {
      return this.isEntry ? '入场材料' : '变更材料'
    },
    btnPermit() {
      return this.statusModules.includes(ProjectModules.materialFeeBtn)
    },
    statusModules() {
      if (OrderStatus[this.status]) {
        return OrderStatus[this.status].modules || []
      }
      return []
    }
  },
  mounted() {
    this.queryMaterialList()
  },
  methods: {
    onSuccess() {
      this.showDialog = false
      this.queryMaterialList()
    },
    tapMaterial() {
      this.showDialog = true
    },
    queryMaterialList() {
      this.loading = true
      ApiProject.materialList({ orderNo: this.orderNo })
        .then((res) => {
          this.loading = false
          const initModule = this.dealMaterialModel(res.init)
          const addModule = this.dealMaterialModel(res.append)
          const reduceModule = this.dealMaterialModel(res.refund)
          this.materialEntryList = initModule.materialList
          this.entryTotal = initModule.mount
          this.materialReduceList = reduceModule.materialList
          this.reduceTotal = reduceModule.mount
          this.materialAddList = addModule.materialList
          this.addTotal = addModule.mount
        })
        .catch((err) => {
          this.$log.error(err)
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    dealMaterialModel(list = []) {
      let mount = 0
      let materialList = []
      if (Array.isArray(list)) {
        list.forEach((item) => {
          mount += Utils.li2yuan(item.totalAmount)

          materialList = materialList.concat(item.itemList || [])
        })
      }
      return { mount, materialList }
    }
  }
}
</script>

<style scoped lang="scss">
@import './../style/orderDetailModule';
</style>
