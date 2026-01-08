<template>
  <div class="contentSetting" style="height: 100%">
    <div class="title-line" style="height: 53px">
      <el-form size="small" ref="queryRef" :inline="true">
        <el-form-item style="margin: 10px 20px">
          <!-- <el-select v-model="orderType" placeholder="请选择工单类别" @change="changeOrderType">
            <el-option v-for="item in orderTypeList" :key="item.key" :label="item.label" :value="item.key"></el-option>
          </el-select> -->
          <el-tabs v-model="orderType" type="card" @tab-click="changeOrderType">
            <el-tab-pane label="维修单" name="1">
              <slot name="commonContent"></slot>
            </el-tab-pane>
            <el-tab-pane label="工程项目" name="2">
              <slot name="commonContent"></slot>
            </el-tab-pane>
            <el-tab-pane label="巡检单" name="3">
              <slot name="commonContent"></slot>
            </el-tab-pane>
            <el-tab-pane label="事项单" name="4">
              <slot name="commonContent"></slot>
            </el-tab-pane>
            <el-tab-pane label="上门费" name="5">
              <slot name="commonContent"></slot>
            </el-tab-pane>
            <!-- 值守服务 -->
            <el-tab-pane label="值守单" name="6">
              <slot name="commonContent"></slot>
            </el-tab-pane>
            <!-- 奖惩方案 -->
            <el-tab-pane label="奖惩方案" name="7">
              <slot name="commonContent"></slot>
            </el-tab-pane>
          </el-tabs>
        </el-form-item>
      </el-form>
    </div>

    <div class="page-content" style="height: calc(100% - 53px); overflow-y: auto">
      <template v-if="!['5', '6', '7'].includes(orderType)">
        <div>
          <span class="title1">多维度考核绩效配置</span>
          <span class="title2">（区域工作量绩效转换表）</span>
        </div>
        <div class="title3" style="margin: 10px 0">{{ infoWord }}</div>
      </template>
      <div v-else-if="orderType === '5'" class="fbc">
        <div>
          <div class="title1">说明：</div>
          <div class="title1">上门费为网点服务基础费用内容</div>
          <div class="title2">根据举例分为多档，进行核算，该举例为：人员上门所在服务站至网点的举例。进行计算。</div>
        </div>
        <el-button type="primary" @click="addDistanceRange">添加距离区间</el-button>
      </div>
      <div v-loading="loading" style="min-height: 400px" v-if="orderType !== '5'">
        <div v-if="!loading">
          <el-collapse v-model="openList">
            <!-- 基础指标 -->
            <template v-if="['1', '3'].includes(orderType)">
              <el-collapse-item title="基础指标" name="1">
                <elf-table :column-rules="baseRules" :data="baseList" align="left">
                  <template slot-scope="scope" slot="operation">
                    <MenuAction
                      :scope="scope"
                      :menu="menuList"
                      @edit="editItem(scope.row, scope.index, 'base')"
                      @delete="deleteItem(scope.row, 'base')"
                    >
                    </MenuAction>
                  </template>
                </elf-table>
                <div style="margin-top: 10px; padding-left: 10px" v-hasPermission="'addData'">
                  <el-button type="text" @click="addItem('base')"> <i class="el-icon-plus"></i>添加指标 </el-button>
                </div>
              </el-collapse-item>
            </template>
            <!-- 设定指标 -->
            <el-collapse-item :title="`设定指标`" name="2">
              <elf-table :column-rules="settingRules" :data="settingList" align="left">
                <template slot-scope="scope" slot="operation">
                  <MenuAction
                    :scope="scope"
                    :menu="menuList"
                    @edit="editItem(scope.row, scope.index, 'setting')"
                    @delete="deleteItem(scope.row, 'setting')"
                  >
                  </MenuAction>
                </template>
              </elf-table>
              <div style="margin-top: 10px; padding-left: 10px" v-hasPermission="'addData'">
                <el-button type="text" @click="addItem('setting')"> <i class="el-icon-plus"></i>添加指标 </el-button>
              </div>
            </el-collapse-item>
          </el-collapse>
        </div>
      </div>
      <!-- 上门费 -->
      <div v-loading="loading" style="min-height: 400px; margin-top: 20px" v-else>
        <elf-table :column-rules="doorFeeRulesList" :data="doorFeeTableList" align="left">
          <template slot-scope="{ index }" slot="index">
            {{ index + 1 }}
          </template>

          <template slot-scope="scope" slot="operation">
            <MenuAction
              :scope="scope"
              :menu="menuList"
              @edit="editdooFee(scope.row, scope.index, 'base')"
              @delete="deletedoorFee(scope.row, 'base')"
            >
            </MenuAction>
          </template>
        </elf-table>
      </div>
    </div>
    <addData :tableType="tableType" :orderType="orderType" ref="addData" @changeRow="getTableDatas(tableType)" />
    <!-- 上门费 -->
    <distance-range-dialog
      ref="distanceRangeDialog"
      @confirm="getDoorFeeTableList"
      :dialogVisible.sync="distanceRangeVisible"
    />
  </div>
</template>

<script>
import ElfTable from '@/components/elfTable'
import addData from './addData'
import ApiOrder from '@/apis/order'
import MenuAction from '@/components/menuAction'
import DistanceRangeDialog from './DistanceRangeDialog.vue'

let labelList = {
  1: '维修',
  2: '项目单',
  3: '巡检',
  4: '方案',
  6: '值守服务',
  7: '奖惩'
}
export default {
  name: 'orgStations',
  components: { ElfTable, addData, MenuAction, DistanceRangeDialog },
  data() {
    return {
      orderTypeList: [
        { label: '维修单', key: '1' },
        { label: '工程项目', key: '2' },
        { label: '巡检单', key: '3' },
        { label: '事项单', key: '4' },
        { label: '值守服务', key: '6' },
        { label: '奖惩方案', key: '7' }
      ],
      orderType: '1',
      baseList: [],
      settingList: [],
      settingList: [],
      settingList3: [],
      openList: ['1', '2', '3', '4'],
      operIndex: null,
      tableType: '',
      loading: false,
      menuList: [
        { label: '编辑', elIcon: 'edit', eventName: 'edit', permission: 'edit' },
        { label: '删除', elIcon: 'delete', eventName: 'delete', permission: 'delete' }
      ],
      doorFeeRulesList: [
        { label: '编号', prop: 'index', width: '180px', slot: true },
        { label: '距离区间', prop: 'standard', width: '180px' },
        { label: '上门金额', prop: 'score', width: '180px' },
        { label: '备注', prop: 'memo', width: '180px' },
        { label: '操作', prop: 'operation', slot: true, width: '100px' }
      ],
      doorFeeTableList: [],
      distanceRangeVisible: false,
      policyTypeMap: {
        REWARD: '奖励',
        PUNISH: '惩罚'
      }
    }
  },
  props: {},
  computed: {
    infoWord() {
      return `单个${this.orderTypeName}绩效值公式：${this.scoreFommula}`
    },
    baseRules() {
      const formTitle = [
        { label: '基础指标名称', prop: 'name', width: '180px' },
        { label: '基础绩效值C(分)', prop: 'score', width: '180px' },
        { label: '比例值系数(P)', prop: 'scale', width: '180px' },
        { label: '操作', prop: 'operation', slot: true, width: '100px' }
      ]
      return formTitle
    },
    settingRules() {
      const formTitle1 = [
        { label: '指标名称', prop: 'name', width: '180px' },
        { label: '基础绩效值K(分/个)', prop: 'score', width: '180px' },
        { label: '比例值系数(P)', prop: 'scale', width: '180px' },
        { label: '操作', prop: 'operation', slot: true, width: '100px' }
      ]
      const formTitle2 = [
        { label: '指标名称', prop: 'name', width: '180px' },
        { label: '基础绩效值K(分/个)', prop: 'score', width: '180px' },
        { label: '比例值系数(P)', prop: 'scale', width: '180px' },
        { label: '事项类型', prop: 'relationName', width: '180px' },
        { label: '操作', prop: 'operation', slot: true, width: '100px' }
      ]
      if (this.orderType == 7) {
        return [
          { label: '奖惩指标', prop: 'name', width: '180px' },
          {
            label: '类型',
            prop: 'policyType',
            width: '120px',
            render: (val) => this.policyTypeMap[val] || '--'
          },
          { label: '基础奖惩值(分)', prop: 'score', width: '160px' },
          { label: '比例值系数(P)', prop: 'scale', width: '150px' },
          { label: '奖惩说明', prop: 'memo', width: '220px', showOverflowTooltip: true },
          { label: '操作', prop: 'operation', slot: true, width: '100px' }
        ]
      }
      return this.orderType != 4 ? formTitle1 : formTitle2
    },
    scoreFommula() {
      if (this.orderType == 4) {
        // return 'W=K*F，F为方案个数;W=K*(P/10000),P为结算金额'
        return 'W=F1*(K1/P1)+...+Fn*(Kn/Pn),F代表工作量个数/金额，K代表设定指标的基础绩效值，P代表比例值系数；'
      }
      if (this.orderType == 2) {
        return 'W=F1*(K1/P1)+...+Fn*(Kn/Pn),F代表工作量个数，K代表设定指标的基础绩效值，P代表比例值系数；'
      }
      if (this.orderType == 1) {
        return 'W=F1*(C1/P1)+...+Fn*(Cn/Pn)+F1*(K1/P1)+...+Fn*(Kn/Pn),F代表工作量个数，C代表基础指标的基础绩效值，K代表设定指标的基础绩效值，P代表比例值系数；'
      }
      if (this.orderType == 3) {
        return '、W=F1*(C1/P1)+...+Fn*(Cn/Pn)+F1*(K1/P1)+...+Fn*(Kn/Pn),F代表工作量个数，C代表基础指标的基础绩效值，K代表设定指标的基础绩效值，P代表比例值系数；'
      }
      return 'W=C+(K*B);B代表点位个数'
    },
    orderTypeName() {
      if (this.orderType == 2) {
        return '项目单'
      }
      let obj = this.orderTypeList.find((x) => {
        return x.key == this.orderType
      })
      if (obj) {
        return obj.label
      }
    }
  },
  mounted() {
    this.changeOrderType()
  },
  methods: {
    // 获取上门费列表
    async getDoorFeeTableList() {
      try {
        this.loading = true
        let res = await ApiOrder.performanceTypeList({ orderType: this.orderType })
        this.doorFeeTableList = res.result
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
    // 添加上门费
    addDistanceRange() {
      this.distanceRangeVisible = true
    },
    // 删除上门费
    async deletedoorFee(row) {
      try {
        await this.$esConfirm({ content: `此操作将永久删除该数据，是否继续？` })
        await ApiOrder.performanceTypeDelete({ id: row.id })
        this.$message.success('删除成功')
        this.getDoorFeeTableList()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 修改上门费
    editdooFee(row) {
      this.distanceRangeVisible = true
      this.$refs.distanceRangeDialog.formObj = JSON.parse(JSON.stringify(row))
      console.log('this.$refs.distanceRangeDialog.formObj', this.$refs.distanceRangeDialog.formObj)
    },
    changeOrderType() {
      if (this.orderType == 5) {
        return this.getDoorFeeTableList()
      }
      this.getTableDatas()
    },
    async getTableDatas(tableType) {
      console.log('tableType', tableType)
      this.loading = true
      if (!tableType || tableType == 'base') {
        try {
          let res = await ApiOrder.performanceTypeList({ orderType: this.orderType, type: 1 })
          this.baseList = res.result
        } catch (err) {
          this.$log.error(err)
          err.errMsg && this.$message.error(err.errMsg)
        }
      }
      if (!tableType || tableType == 'setting') {
        try {
          let res = await ApiOrder.performanceTypeList({ orderType: this.orderType, type: 0 })
          this.settingList = res.result
        } catch (err) {
          this.$log.error(err)
          err.errMsg && this.$message.error(err.errMsg)
        }
      }
      this.loading = false
    },
    submitData() {
      let param = {
        orderType: this.orderType
      }
      ApiOrder.performanceTypeCreate({ ...param })
        .then(() => {
          this.$message.success('创建成功')
        })
        .catch((err) => {
          this.$log.error(err)
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    addItem(tableType) {
      this.$refs.addData.dialogVisible = true
      this.$refs.addData.operType = 0
      this.tableType = tableType
      this.$refs.addData.setInitValue({})
    },
    editItem(data, index, tableType) {
      this.$refs.addData.dialogVisible = true
      this.$refs.addData.operType = 1
      this.operIndex = index
      this.tableType = tableType
      this.$refs.addData.setInitValue(data)
    },
    async deleteItem(row, type) {
      try {
        await this.$esConfirm({ content: `此操作将永久删除该数据，是否继续？` })
        await ApiOrder.performanceTypeDelete({ id: row.id })
        this.$message.success('删除成功')
        this.getTableDatas(type)
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
      }
    }
  }
}
</script>
<style scoped lang="scss">
.title-line {
  border-bottom: 1px solid #ccc;
}

.page-content {
  padding: 20px;

  .title1 {
    font-size: 14px;
    color: #333;
  }

  .title2 {
    font-size: 14px;
    color: #666;
  }

  .title3 {
    font-size: 13px;
    color: #666;
  }
}
</style>
