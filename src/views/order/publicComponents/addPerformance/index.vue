<template>
  <div class="addPerformance" v-if="hasPerformance">
    <div class="repairContainer-titleBox fbc">
      <div class="repairContainer-title">绩效信息</div>
      <div class="repairContainer-title-total" v-if="!performanceRevise">绩效合计：{{ total + quantifiedTotal }}</div>
    </div>
    <!-- 工程单器材合并清单（工程项目特有） -->
    <el-form-item label="工单占比：" v-if="orderDetail.name && orderType == 2">
      <div class="chart-wrap">
        <div v-show="engineerList && engineerList.length" ref="huanChart" style="width: 600px; height: 300px"></div>
        <div v-show="!engineerList || engineerList.length == 0" class="no-data">暂无数据</div>
      </div>
    </el-form-item>
    <!-- 量化绩效 -->
    <div class="collapse" v-if="hasQuantitativePerformance">
      <div class="collapse-item" @click="quantizationContentShow = !quantizationContentShow">
        <div class="item-action fc">
          <i class="el-icon-caret-right" :class="{ 'el-icon-show': quantizationContentShow }"></i>
          <p class="item-action-title">量化绩效</p>
          <span class="total-score">分项：{{ quantifiedTotal }}</span>
        </div>
        <div @click.stop class="item-content" :class="{ 'item-content-show': quantizationContentShow }">
          <el-table :data="quantifiedData" style="width: 100%">
            <el-table-column prop="typeName" label="工作指标" align="left" min-width="200"> </el-table-column>
            <el-table-column prop="score" label="服务站绩效基础值（分）" align="center" min-width="180">
            </el-table-column>
            <el-table-column prop="scale" label="比例值系数P" align="center" min-width="120"> </el-table-column>
            <el-table-column prop="typeCount" label="数量（个）" align="center" min-width="120"> </el-table-column>
            <el-table-column prop="subtotal" fixed="right" label="小计" align="center" min-width="120">
              <template slot-scope="scope">
                {{ turnToRightNumber((scope.row.score * scope.row.typeCount) / scope.row.scale) }}
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
    <!-- 量化绩效结束 -->

    <!-- 非量化绩效 -->
    <div class="collapse">
      <div class="collapse-item" @click="nonQuantizationContentShow = !nonQuantizationContentShow">
        <div class="item-action fc">
          <i class="el-icon-caret-right" :class="{ 'el-icon-show': nonQuantizationContentShow }"></i>
          <p class="item-action-title">非量化绩效</p>
          <span class="total-score">分项：{{ total }}</span>
        </div>
        <div @click.stop class="item-content" :class="{ 'item-content-show': nonQuantizationContentShow }">
          <el-form-item label="工作内容：">
            <el-select
              v-model="params.performanceIds"
              placeholder="请选择工作内容"
              multiple
              collapse-tags
              @change="changeSelectContents"
            >
              <el-option-group v-for="group in repairContentList" :key="group.label" :label="group.label">
                <el-option
                  v-for="item in group.options"
                  :key="item.value"
                  :disabled="item.disabled"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-option-group>
            </el-select>
            <span style="font-weight: 700; margin-left: 20px" v-if="performanceRevise">
              历史绩效合计：
              <span style="color: #4e7cff">{{ orderDetail.performance.totalScore }} </span>
            </span>
            <!-- 原总分 -->
            <span style="font-weight: 700; margin-left: 20px">
              {{ performanceRevise ? '修订' : '' }}绩效合计：
              <span
                style="color: #4e7cff"
                :class="{ redColor: total > 0 && performanceRevise, greenColor: total < 0 && performanceRevise }"
                >{{ total > 0 && performanceRevise ? `+${total}` : total }}
              </span>
            </span>

            <!-- 外包 （工程项目特有） -->
            <span v-if="orderDetail.name && orderType == 2">
              <el-button
                v-hasPermission="'addOutSource'"
                icon="el-icon-plus"
                style="margin-left: 20px"
                size="mini"
                @click="updateVisible(true)"
                >外包结算</el-button
              ></span
            >
            <!-- 外包  （工程项目特有）-->

            <!-- 原总分 -->
            <div class="baseItem">
              <div v-for="(item, index) in params.performanceContents" :key="index" class="item">
                <span class="itemTitle">{{ item.name || item.typeName }}</span>
                <div class="input">
                  <!-- <span v-if="orderType == 3" style="font-size: 16px;vertical-align: sub;">x {{ item.typeCount }}</span> -->
                  <span class="score item-scale" v-if="item.providerScore">{{
                    turnToRightNumber(item.providerScore / item.scale)
                  }}</span>
                  <span v-else class="score item-scale">{{ turnToRightNumber(item.score / item.scale) }}</span>
                  <el-input-number
                    :key="`performanceContents${index}`"
                    controls-position="right"
                    size="mini"
                    v-model="item.typeCount"
                    placeholder="请输入"
                    :min="0"
                    :max="item.type == 1 ? 1 : 99999999"
                    step-strictly
                    :step="1"
                    style="width: 100px"
                    @change="changeScore(item)"
                  ></el-input-number>
                  <sub>{{ getUnit(item) }}</sub>
                </div>
                <span class="itemInfo">
                  <!-- <span class="score">
              {{ turnToRightNumber((item.score / item.scale) * item.typeCount) }}
              {{ item.oldCalcScore }}
            </span>
            <span class="unit">分</span> -->
                  <!-- 差值 -->
                  <span class="score" v-if="item.oldCalcScore !== undefined && performanceRevise">
                    <!-- 原来的绩效分 -->
                    {{ turnToRightNumber(item.oldCalcScore) }}
                    <!-- 原来的绩效分 -->
                    <span
                      :class="{
                        greenColor: turnToRightNumber(item.calcScore - item.oldCalcScore) < 0,
                        redColor: turnToRightNumber(item.calcScore - item.oldCalcScore) > 0,
                        difference: true
                      }"
                    >
                      {{
                        turnToRightNumber(item.calcScore - item.oldCalcScore) > 0
                          ? `+${turnToRightNumber(item.calcScore - item.oldCalcScore)}`
                          : turnToRightNumber(item.calcScore - item.oldCalcScore)
                      }}</span
                    >
                  </span>
                  <span class="score" v-else>
                    {{ turnToRightNumber(item.calcScore) }}
                  </span>
                  <!-- <span class="unit">分</span> -->
                  <!-- 差值 -->
                </span>
              </div>
            </div>
          </el-form-item>
        </div>
      </div>
    </div>

    <!-- 外包内容展示 -->
    <el-form-item>
      <!-- 原总分 -->
      <div class="baseItem">
        <div v-for="(item, index) in params.otherPerformanceContents" :key="index" class="item">
          <span class="itemTitle">{{ item.name || item.typeName }}</span>
          <div class="input">
            <!-- <span v-if="orderType == 3" style="font-size: 16px;vertical-align: sub;">x {{ item.typeCount }}</span> -->
            <span class="score item-scale" v-if="item.providerScore">{{
              turnToRightNumber(item.providerScore / item.scale)
            }}</span>
            <span v-else class="score item-scale">{{ turnToRightNumber(item.score / item.scale) }}</span>
            <el-input-number
              :key="`performanceContents${index}`"
              controls-position="right"
              size="mini"
              v-model="item.typeCount"
              placeholder="请输入"
              :min="0"
              :max="1"
              step-strictly
              :step="1"
              style="width: 100px"
              @change="changeScore(item)"
            ></el-input-number>
            <sub>个</sub>
          </div>
          <span class="itemInfo">
            <span class="score" v-if="item.oldCalcScore !== undefined && performanceRevise">
              <!-- 原来的绩效分 -->
              {{ turnToRightNumber(item.oldCalcScore) }}
              <!-- 原来的绩效分 -->
              <span
                :class="{
                  greenColor: turnToRightNumber(item.calcScore - item.oldCalcScore) < 0,
                  redColor: turnToRightNumber(item.calcScore - item.oldCalcScore) > 0,
                  difference: true
                }"
              >
                {{
                  turnToRightNumber(item.calcScore - item.oldCalcScore) > 0
                    ? `+${turnToRightNumber(item.calcScore - item.oldCalcScore)}`
                    : turnToRightNumber(item.calcScore - item.oldCalcScore)
                }}</span
              >
            </span>
            <span class="score" v-else> {{ turnToRightNumber(item.score * item.typeCount) }} </span>
            <el-button size="mini" v-if="!performanceRevise" style="margin-left: 200px" @click="deleteOutSource(index)">
              删除</el-button
            >
          </span>
          <!-- 差值 -->
        </div>
      </div>
    </el-form-item>
    <!-- 外包内容展示 -->
    <!-- 绩效分配 -->
    <div class="collapse">
      <div class="collapse-item" @click="performanceDistributionContentShow = !performanceDistributionContentShow">
        <div class="item-action fc">
          <i class="el-icon-caret-right" :class="{ 'el-icon-show': performanceDistributionContentShow }"></i>
          <p class="item-action-title">绩效分配</p>
        </div>
        <div @click.stop class="item-content" :class="{ 'item-content-show': performanceDistributionContentShow }">
          <el-form-item label="绩效分配：" required>
            <div>
              <el-select
                @change="changeSelectPoints"
                v-model="params.engineerIds"
                size="small"
                key="label"
                placeholder="请选择人员"
                multiple
                collapse-tags
              >
                <el-option
                  v-for="item in engineerList"
                  :label="item.name"
                  :disabled="item.disabled"
                  :key="item.userNo"
                  :value="item.userNo"
                />
              </el-select>
            </div>
            <div class="meritsItem">
              <div v-for="(item, index) in params.performanceRecords" :key="index" class="item">
                <div class="itemTitle">
                  <span>{{ item.name || item.userName }}</span>
                  <span>{{ item.phone }}</span>
                  <p
                    class="performance-confirm"
                    v-if="confirmObj(item.confirm)"
                    :style="{ 'background-color': confirmObj(item.confirm).color }"
                  >
                    {{ confirmObj(item.confirm).text }}
                  </p>
                  <!-- <div style="font-size: 13px;line-height: 24px;height: 20px;">{{ item.name || item.userName }}</div>
                    <div style="font-size: 12px;line-height: 20px;height: 20px;">{{ item.phone }}</div>-->
                </div>
                <div class="input">
                  <el-input-number
                    :key="`performanceRecords${index}`"
                    v-model="item.allocationRatio"
                    placeholder="请输入"
                    :min="0"
                    :max="100"
                    step-strictly
                    :step="1"
                    size="mini"
                    :precision="0"
                    controls-position="right"
                    style="width: 100px"
                    @change="changeTypeCount(item)"
                  ></el-input-number>
                  <sub>%</sub>
                </div>
                <span class="itemInfo">
                  <!-- <span class="score">{{ item.calcScore }}</span> -->
                  <!-- <span class="score">{{ item.oldCalcScore }}</span>
            <span class="unit">分</span> -->
                  <!-- 差值 -->
                  <span class="score" v-if="item.oldCalcScore !== undefined && performanceRevise">
                    <!-- {{ turnToRightNumber(item.oldCalcScore) }} -->
                    <span :class="{ redColor: item.calcScore > 0, greenColor: item.calcScore < 0, difference: true }">
                      {{
                        turnToRightNumber(item.calcScore) > 0
                          ? `+${turnToRightNumber(item.calcScore)}`
                          : turnToRightNumber(item.calcScore)
                      }}</span
                    >
                  </span>
                  <span class="score" v-else>
                    {{ turnToRightNumber(item.calcScore) }}
                  </span>
                  <!-- 差值 -->
                </span>
              </div>
            </div>
          </el-form-item>
        </div>
      </div>
    </div>

    <!-- 绩效修订记录 -->
    <el-form-item v-if="performanceRevise" label="绩效修订说明：" required>
      <div class="radio-textarea">
        <el-radio-group v-model="params.radio" size="mini" @input="changeRadio">
          <el-radio label="绩效组成有误"></el-radio> <br />
          <el-radio label="重新分配"></el-radio><br />
          <el-radio label="其他"></el-radio><br />
        </el-radio-group>
        <el-input
          v-show="params.radio === '其他'"
          type="textarea"
          :rows="2"
          placeholder="请输入绩效修订说明"
          v-model.trim="params.textarea"
        >
        </el-input>
      </div>
    </el-form-item>
    <!-- 绩效修订记录 -->

    <!-- 添加外包弹窗 -->
    <out-source-dialog
      @setOutsourceList="setOutsourceList"
      @updateVisible="updateVisible"
      :dialogVisible="addOutSourceDialogVisible"
    />
    <!-- 添加外包弹窗 -->
  </div>
</template>

<script>
import ApiOrder from '@/apis/order'
import { getHuanOptions } from './echartConfig'
import * as echarts from 'echarts'
import OutSourceDialog from './components/OutSourceDialog.vue'

export default {
  components: { OutSourceDialog },
  name: 'AddPerformance',
  props: {
    orderType: {
      type: Number | String,
      default: ''
    },
    equipmentList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      basePerformanceContents: [],
      orderDetail: {},
      params: {
        performanceContents: [], //绩效内容（工作内容内容）
        performanceRecords: [], //绩效记录（工程师）
        otherPerformanceContents: [], //外包内容
        //记录id使用，无关提交
        performanceIds: [], //已选的巡检内容id列表
        engineerIds: [], //已选的工程师id列表,
        radio: '其他',
        textarea: ''
      },
      engineerList: [], //工程师列表
      repairContentList: [], //绩效设定列表
      oldRepairContentList: [],
      addOutSourceDialogVisible: false,
      quantizationContentShow: true,
      nonQuantizationContentShow: true,
      performanceDistributionContentShow: true
    }
  },
  computed: {
    //是否展示绩效信息,已完工（工单修订）不需要展示绩效
    hasPerformance() {
      const { moduleConfig } = this.orderDetail
      return moduleConfig && moduleConfig.includes('PERFORMANCE')
    },
    // 是否量化绩效
    hasQuantitativePerformance() {
      const { moduleConfig } = this.orderDetail
      return moduleConfig && moduleConfig.includes('QUANTITATIVE_PERFORMANCE')
    },
    // 绩效总分
    totalPoint() {
      let result = 0
      this.params.performanceContents.forEach((x) => {
        const calcScore = this.turnToRightNumber((x.score / x.scale) * x.typeCount)
        result += calcScore
      })
      return this.turnToRightNumber(result)
    },
    total() {
      if (!Array.isArray(this.params.performanceContents) || this.params.performanceContents.length === 0) {
        // 如果存在外包
        if (this.orderDetail.name && this.orderType == 2) return this.outSourceTotal
        return 0
      }
      const { performanceContents } = JSON.parse(JSON.stringify(this.params))
      let total = this.turnToRightNumber(
        performanceContents.reduce(
          (total, item) => (item.oldCalcScore ? total + (item.calcScore - item.oldCalcScore) : total + item.calcScore),
          0
        )
      )
      // 如果存在外包（工程项目特有）
      if (this.orderDetail.name && this.orderType == 2) {
        total += this.outSourceTotal
      }
      return total
    },
    // 外包合计
    outSourceTotal() {
      return this.turnToRightNumber(
        this.params.otherPerformanceContents.reduce(
          (total, item) =>
            item.oldCalcScore !== undefined
              ? total + (item.calcScore * item.typeCount - item.oldCalcScore)
              : total + item.score * item.typeCount,
          0
        )
      )
    },
    // 工单状态--完成
    finishStatus() {
      return this.orderDetail.status == 'FINISH'
    },
    // 是否为绩效修订
    performanceRevise() {
      return this.$route.query.performanceRevise
    },
    isShowAll() {
      return this.$route.query.isShowAll
    },
    // 量化绩效数据
    quantifiedData() {
      if (!this.equipmentList || !this.equipmentList.length) return []

      let equipmentList = this.equipmentList.filter((item) => {
        if (item && item.performanceInfo) {
          return true
        }
      })
      equipmentList = equipmentList.map((item) => {
        return {
          // ...item
          ...item.performanceInfo,
          typeCount: item.installQuantity
          // typeName: item.performanceInfo.typeName || item.name
        }
      })

      return equipmentList
    },
    // 量化绩效总分
    quantifiedTotal() {
      if (!this.hasQuantitativePerformance) return 0
      return this.turnToRightNumber(
        this.quantifiedData.reduce(
          (total, item) => total + this.turnToRightNumber((item.typeCount * item.score) / (item.scale || 1)),
          0
        )
      )
    }
  },
  watch: {
    // 监听器材列表变化
    equipmentList: {
      handler(newVal) {
        // 当器材列表变化时,更新绩效分配
        if (newVal && newVal.length) {
          this.distributeDifference()
        }
      },
      deep: true
    }
  },
  methods: {
    // 修改绩效说明
    changeRadio(val) {
      if (val !== '绩效组成有误' || val !== '重新分配') this.params.textarea = ''
    },
    // 删除外包
    deleteOutSource(index) {
      this.params.otherPerformanceContents.splice(index, 1)
      this.distributeDifference()
    },
    setOutsourceList(list) {
      if (!list || list.length === 0) {
        console.error('List is empty or undefined')
        return
      }

      const typeName = list[0].typeName

      const index = this.params.otherPerformanceContents.findIndex((v) => {
        return v.typeName === typeName
      })
      if (index !== -1) return
      if (this.performanceRevise) {
        list.forEach((item) => {
          item.oldCalcScore = 0
          item.calcScore = item.score
        })
      }
      this.params.otherPerformanceContents = [...this.params.otherPerformanceContents, ...list]
      this.distributeDifference()
    },
    // 添加外包
    updateVisible(visible) {
      this.addOutSourceDialogVisible = visible
    },

    //外部初始化
    initParams(orderDetail) {
      try {
        this.orderDetail = orderDetail
        const { performance, engineerList } = orderDetail
        if (!performance) return false
        this.params.performanceRecords = performance.performanceRecords.length ? performance.performanceRecords : []
        // 外包
        this.params.otherPerformanceContents = performance.otherPerformanceContents.length
          ? performance.otherPerformanceContents
          : []
        ///计算工单占比信息***
        //重置orderNum数量
        engineerList.forEach((item) => {
          if (!item.orderNum) item.orderNum = 1
        })
        //获取总数量，一般为3，工程项目例外，为了契合工程项目而写的方法
        const orderNumTotal = engineerList.reduce((total, item) => total + item.orderNum, 0)
        //不包含最后一项的百分比和,方便计算最后一项，因为最后一项是求差计算，保证相加为100%
        let ratioTotal = 0
        engineerList.forEach((item, index) => {
          if (index !== engineerList.length - 1) {
            item.allocationRatio = parseInt((item.orderNum / orderNumTotal) * 100)
            ratioTotal += item.allocationRatio
          } else {
            item.allocationRatio = 100 - ratioTotal
          }
          item.allocationScore = (this.totalScore * item.allocationRatio) / 100
          item.calcScore = item.allocationScore
        })
        this.engineerList = performance.performanceRecords.map((e) => {
          return {
            name: e.userName,
            value: e.orderNum || 1,
            allocationRatio: e.allocationRatio
          }
        })
        ///end***

        //当外层没有工程师列表时，应是根据orderNum（没有就默认1）计算绩效占比
        if (performance.performanceRecords.length) {
          this.params.performanceRecords = performance.performanceRecords
        } else {
          this.params.performanceRecords = engineerList
        }
        this.params.performanceRecords.forEach((item) => {
          item.calcScore = item.allocationScore || 0
          item.allocationRatio = item.allocationRatio || 0
        })
        if (performance.performanceRecords.length) {
          this.params.performanceRecords.forEach((v) => {
            v.userNo = v.userNo || v.userId
          })
          this.params.engineerIds = performance.performanceRecords.map((i) => i.userNo)
        } else {
          this.params.engineerIds = engineerList.map((i) => i.userNo)
        }
        // //根据绩效内容是否为空，若有则填充
        this.params.performanceContents = performance.performanceContents || []
        this.getPerformanceTypeList()
        //填充工单占比
        const _engineerList = engineerList || []
        this.engineerList = _engineerList.map((e) => {
          return {
            name: e.userName,
            value: e.orderNum,
            allocationRatio: e.allocationRatio
          }
        })
        this.addOldCalcScore()
        this.initChart(this.engineerList)
      } catch (error) {}
    },
    //1.2 工具方法 - 数额补差（使其最后一项会补差1）
    distributePoints(totalPoints, numPeople) {
      const baseAllocation = Math.floor(totalPoints / numPeople)
      const remainingPoints = totalPoints % numPeople
      let allocations = []
      for (let i = 0; i < numPeople; i++) {
        let personAllocation = baseAllocation
        if (i === numPeople - 1) personAllocation += remainingPoints
        allocations.push(personAllocation)
      }
      return allocations
    },
    //1.2 工具方法 - 初始化工单占比环形图
    initChart(dataList) {
      this.$nextTick(() => {
        // orderDetail.name && orderType == 2
        if (!this.$refs.huanChart) return
        const chart = echarts.init(this.$refs.huanChart)
        let huanOption = getHuanOptions(dataList)
        chart.setOption(huanOption)
      })
    },
    //1.3 获取工作内容内容列表
    async getPerformanceTypeList() {
      const data = await ApiOrder.performanceTypeList({
        orderType: this.orderType || null,
        providerId: this.orderDetail.providerId || null, // 2.7.1新增服务站绩效占比
        //针对巡检单和事项单需要一些特殊的标识符
        relationCode: this.orderType == 3 ? this.orderDetail.childCustomerTypeCode : null,
        relationId: this.orderType == 4 ? this.orderDetail.typeId : null,
        orderNo: this.orderDetail.orderNo || null // 通过订单号获取对应旧的工作内容
      })
      data.result.forEach((item) => {
        item.typeId = item.id
        item.value = item.id
        item.label = item.name
        item.id = null
        item.typeCount = 1
      })
      if (this.params.performanceContents.length) {
        const recordsIds = data.result.map((v) => v.typeId)
        this.params.performanceContents.forEach((v) => {
          if (recordsIds.includes(v.typeId)) {
            this.params.performanceIds.push(v.typeId)
          }
        })
      }
      const baseList = data.result.filter((v) => v.type === 1)
      const settingList = data.result.filter((v) => v.type === 0)
      const repairContentList = []
      if (baseList.length) {
        repairContentList.push({ label: '基础指标', options: baseList })
      }
      if (settingList.length) {
        repairContentList.push({ label: '设定指标', options: settingList })
      }
      this.oldRepairContentList = data.result
      this.repairContentList = repairContentList
      // 已经添加过的的绩效信息performanceIds不能删除
      let performanceIdsSet = new Set()
      if (Array.isArray(this.params.performanceIds)) {
        performanceIdsSet = new Set(this.params.performanceIds)
      }

      if (Array.isArray(this.repairContentList)) {
        this.repairContentList.forEach((v) => {
          if (Array.isArray(v.options)) {
            v.options.forEach((item) => {
              if (performanceIdsSet.has(item.typeId) && this.finishStatus) {
                item.disabled = true
              }
            })
          }
        })
      }
      this.getOrderEngineersPeopleList()
    },
    //1.4 进场请求 - 获取工程师列表
    async getOrderEngineersPeopleList() {
      const res = await ApiOrder.getOrderEngineersPeopleList({ orderNo: this.orderDetail.orderNo })
      res.result.forEach((v) => {
        v.userNo = v.userNo || v.userId
        const _arr = this.orderDetail.engineerList.find((item) => item.userNo == v.userNo)
        if (_arr) v.confirm = _arr.confirm
      })
      this.engineerList = res.result
      // 已经添加过的的绩效信息engineerIds不能删除
      let engineerIdsSet = new Set()
      if (Array.isArray(this.params.engineerIds)) {
        engineerIdsSet = new Set(this.params.engineerIds)
      }

      if (Array.isArray(this.engineerList)) {
        this.engineerList.forEach((v) => {
          if (engineerIdsSet.has(v.userId) && this.finishStatus) {
            v.disabled = true
          }
        })
      }
    },
    ///***************2. 绩效改动***************
    //2.1 绩效设置变动事件
    changeSelectContents(e) {
      let performanceContents = JSON.parse(JSON.stringify(this.params.performanceContents))
      let performanceRecordIds = performanceContents.map((x) => x.typeId)
      // 新增：找出历史内容中 typeName 包含“上门费”且 data.result 没有的项
      const dataTypeIds = this.oldRepairContentList.map((v) => v.typeId)
      const extraContents = performanceContents.filter(
        (item) => !dataTypeIds.includes(item.typeId) && item.typeName && item.typeName.includes('上门费')
      )
      // 合并基础内容、接口返回内容、以及需要保留的“上门费”项
      this.params.performanceContents = this.basePerformanceContents.concat(
        this.oldRepairContentList.filter((obj) => {
          return this.params.performanceIds.includes(obj.typeId)
        }),
        extraContents
      )

      /**** 2.7.1 展示绩效修订的值 ******/
      const performanceContentsMap = new Map(this.params.performanceContents.map((item) => [item.typeId, item]))
      performanceContents.forEach((x) => {
        if (performanceContentsMap.has(x.typeId)) {
          performanceContentsMap.get(x.typeId).oldCalcScore = x.oldCalcScore
          performanceContentsMap.get(x.typeId).providerScore = x.providerScore // 添加旧绩效分
          performanceContentsMap.get(x.typeId).scale = x.scale // 添加旧比例值
        }
      })
      this.params.performanceContents = Array.from(performanceContentsMap.values())
      /**** 2.7.1 展示绩效修订的值 ******/

      if (this.params.performanceContents.length) {
        this.params.performanceContents.forEach((x) => {
          if (!performanceRecordIds.includes(x.typeId)) {
            x.typeCount = x.typeCount === undefined ? 1 : x.typeCount
          } else {
            let item = performanceContents.find((y) => {
              return y.typeId == x.typeId
            })
            x.typeCount = item.typeCount
            x.calcScore = item.calcScore
          }
          x.oldCalcScore = x.oldCalcScore || 0
          this.changeScore(x)
        })
      } else {
        this.params.performanceRecords.forEach((x) => {
          x.calcScore = 0
        })
      }
      this.distributeDifference() // 修复有外包费用时，选择工作内容，再清空选择的内容，工程师绩效分计算错误
    },
    //2.2 绩效分配 人员变动事件
    changeSelectPoints(e) {
      let performanceRecords = JSON.parse(JSON.stringify(this.params.performanceRecords))
      let performanceRecordIds = performanceRecords.map((x) => {
        return x.userNo
      })
      this.params.performanceRecords = this.engineerList.filter((obj) => this.params.engineerIds.includes(obj.userNo))
      /**** 2.7.1 展示绩效修订的值 ******/
      const performanceRecordsMap = new Map(performanceRecords.map((item) => [item.userNo, item]))
      this.params.performanceRecords.forEach((x) => {
        if (performanceRecordsMap.has(x.userNo)) {
          x.oldCalcScore = performanceRecordsMap.get(x.userNo).oldCalcScore
        }
      })
      /**** 2.7.1 展示绩效修订的值 ******/
      this.params.performanceRecords.forEach((x) => {
        if (!performanceRecordIds.includes(x.userNo)) {
          x.allocationRatio = x.allocationRatio === undefined ? 0 : x.allocationRatio
          x.calcScore = this.turnToRightNumber((this.totalPoint * x.allocationRatio) / 100)
        } else {
          let item = performanceRecords.find((y) => y.userNo == x.userNo)
          x.allocationRatio = item.allocationRatio
          x.calcScore = item.calcScore
        }
        x.oldCalcScore = x.oldCalcScore || 0
      })
    },
    //2.3 获取单位
    getUnit(val) {
      if (this.orderType == 4) return '个或元'
      return '个'
    },
    //2.4 绩效分配比分值更改事件
    changeTypeCount(item) {
      if (item) {
        item.calcScore = this.turnToRightNumber((this.total * item.allocationRatio) / 100)
        this.$forceUpdate()
      }
      this.distributeDifference()
      //
      //不包含最后一项的总分
      // let totalCalcScore = 0
      // let totalRatio = 0
      // const lastIndex = this.params.performanceRecords.length - 1
      // this.params.performanceRecords.forEach((v, index) => {
      //   totalRatio = totalRatio + v.allocationRatio
      //   // 不计算最后一项的得分
      //   if (index !== lastIndex) {
      //     totalCalcScore = totalCalcScore + v.calcScore
      //   }
      // })
      // //如果分配总比值为100，那么最后一项为减法获取
      // if (totalRatio == 100) {
      //   this.params.performanceRecords[lastIndex].calcScore = this.turnToRightNumber(this.totalPoint - totalCalcScore)
      // }
      this.$forceUpdate()
    },
    //2.5 计算绩效数
    turnToRightNumber(x) {
      if (isNaN(x)) return 0
      return Math.round(+x * 100) / 100
    },
    //2.6 绩效设置变动数量改变事件
    changeScore(item) {
      item.typeCount = item.typeCount || 0
      item.typeCount = this.turnToRightNumber(parseInt(item.typeCount))
      this.params.performanceContents.forEach((pItem) => {
        if (pItem.typeId === item.typeId) pItem.typeCount = item.typeCount || 0
      })
      // 如果是原来的工作内容使用原来的分值
      item.providerScore
        ? (item.calcScore = this.turnToRightNumber(item.typeCount * (item.providerScore / item.scale)))
        : (item.calcScore = this.turnToRightNumber((item.typeCount * item.score) / (item.scale || 1)))
      this.changePerformanceRecords(item)
    },
    //2.6 绩效设置变动数量，引发的人员绩效分值变化
    changePerformanceRecords() {
      // let totalCount = 0
      // for (let i = 0; i < this.params.performanceContents.length; i++) {
      //   totalCount += this.params.performanceContents[i].calcScore
      // }
      this.params.performanceRecords.forEach((x) => {
        x.calcScore = this.turnToRightNumber((this.total * x.allocationRatio) / 100)
      })
      this.params.performanceRecords = JSON.parse(JSON.stringify(this.params.performanceRecords))
      this.changeTypeCount()
    },
    openTemplateListDialog() {
      this.$refs.templateListDialog.show = true
    },
    confirmObj(confirm) {
      const confirmObj = { text: '', color: '' }
      if (this.status == 'READY_APPROVE') return false
      if (typeof confirm !== 'boolean') return false
      confirmObj.text = confirm ? '认可' : '不认可'
      confirmObj.color = confirm ? '#007bff' : '#f4a126'
      return confirmObj
    },
    //外层调用，处理绩效信息
    handlePerformance() {
      return new Promise((resolve, reject) => {
        const params = {
          ...this.params,
          quantitativePerformanceContents: this.hasQuantitativePerformance ? this.quantifiedData : []
        }
        if (this.hasPerformance) {
          //如果选择了绩效内容，但是数量为空或为0，也需要拦截
          // for (const item of params.performanceContents) {

          //   if (!item.typeCount) reject({ custom: true, msg: '当前工作内容有未填写的项' })
          // }

          // 拦截工程师未选择
          params.performanceRecords.length <= 0 && reject({ custom: true, msg: '您还暂未分配绩效' })
          //计算总比例，拦截比例不为100%
          const performanceTotal = params.performanceRecords.reduce((sumData, key) => {
            return sumData + key.allocationRatio
          }, 0)
          // 审核和修订 拦截异常绩效分配
          console.log(this.isShowAll || this.performanceRevise)
          if (this.isShowAll || this.performanceRevise)
            performanceTotal != 100 && reject({ custom: true, msg: '绩效分配比例合计需为100' })

          // performanceTotal != 100 && reject({ custom: true, msg: '绩效分配比例合计需为100' })
          //重新赋值id，怕id会错乱，后端接口需要userId，勿动！！
          params.performanceRecords.forEach((v) => {
            v.userId = v.userNo || v.userId
          })
        } else {
          delete params.performanceContents
          delete params.performanceRecords
        }
        // 修改绩效说明
        if (this.performanceRevise) {
          const { radio, textarea } = params

          // 空值检查
          if (radio === '其他' && (!textarea || textarea.trim() === '')) {
            reject({ custom: true, msg: '绩效修订说明不能为空' })
          } else {
            params.memo = radio === '其他' ? textarea : radio
          }
        }

        delete params.engineerIds
        delete params.performanceIds
        delete params.radio
        delete params.textarea

        resolve(params)
      })
    },
    // 添加旧绩效分值
    addOldCalcScore() {
      /****** 2.7.1 添加绩效修订记录*/
      this.params.performanceRecords.forEach((item) => {
        if (this.performanceRevise) {
          item.oldCalcScore = item.calcScore // 添加旧分值
        }
        if (this.finishStatus) {
          // 修订状态
          item.calcScore = 0 // 初始化分值
        }
      })
      this.params.performanceContents.forEach((item) => {
        if (!item.oldCalcScore && this.finishStatus) {
          // 修订状态
          item.oldCalcScore = item.calcScore
        }
      })
      // 外包
      this.params.otherPerformanceContents.forEach((item) => {
        if (!item.oldCalcScore && this.finishStatus) {
          // 修订状态
          item.oldCalcScore = item.calcScore
        }
      })
    },
    // 补差方法
    distributeDifference() {
      const performanceRecords = this.params.performanceRecords
      let quantifiedData = []
      // 有器材绩效
      if (this.hasQuantitativePerformance) {
        quantifiedData = this.quantifiedData
      }
      // 修订状态 不计入计算
      if (this.performanceRevise) {
        quantifiedData = []
      }
      const performanceContents = [
        ...this.params.performanceContents,
        ...this.params.otherPerformanceContents, // 外包绩效
        ...quantifiedData // 器材绩效
      ]
      performanceContents.forEach((item) => {
        if (item.providerScore) {
          // 使用 providerScore 进行计算，保留两位小数
          item.finalScore = this.turnToRightNumber(item.typeCount * (item.providerScore / item.scale))
        } else {
          // 使用 score 进行计算，保留两位小数
          item.finalScore = this.turnToRightNumber((item.typeCount * item.score) / (item.scale || 1))
        }
        if (item.oldCalcScore) {
          item.finalScore = this.turnToRightNumber(item.finalScore - item.oldCalcScore)
        }
        // 绩效分配分，保留两位小数
        performanceRecords.forEach((ele) => {
          if ((item.dataType !== undefined ? item.dataType : item.type) === 0) {
            item.type = 0
            // ele.settingScore = this.turnToRightNumber((ele.allocationRatio * item.finalScore) / 100)
          } else {
            item.type = 1
            // ele.baseScore = this.turnToRightNumber((ele.allocationRatio * item.finalScore) / 100)
          }
        })
      })
      performanceRecords.forEach((item) => {
        item.settingScore = 0
        item.baseScore = 0
        performanceContents.forEach((ele) => {
          if (ele.type === 0) {
            item.settingScore += this.turnToRightNumber((item.allocationRatio * ele.finalScore) / 100)
          } else {
            item.baseScore += this.turnToRightNumber((item.allocationRatio * ele.finalScore) / 100)
          }
        })
      })

      // 按 allocationRatio 分组，排除 allocationRatio 为 0 的项
      const groupedRecords = performanceRecords.reduce((acc, item) => {
        if (item.allocationRatio === 0) {
          return acc // 跳过 allocationRatio 为 0 的项
        }
        if (!acc[item.allocationRatio]) {
          acc[item.allocationRatio] = []
        }
        acc[item.allocationRatio].push(item)
        return acc
      }, {})

      // 获取所有分组
      const groupKeys = Object.keys(groupedRecords)

      if (groupKeys.length === 0) {
        console.warn('所有的 allocationRatio 都为 0，无法进行补差')
        return // 如果所有的 allocationRatio 都为 0，直接退出
      }

      // 设定总分，保留两位小数
      const settingScoreTotal = this.turnToRightNumber(
        performanceContents.filter((item) => item.type === 0).reduce((acc, item) => acc + item.finalScore, 0)
      )

      // 基础总分，保留两位小数
      const baseScoreTotal = this.turnToRightNumber(
        performanceContents.filter((item) => item.type === 1).reduce((acc, item) => acc + item.finalScore, 0)
      )

      // 当前的设定分和基础分总和，保留两位小数
      const currentSettingScore = this.turnToRightNumber(
        performanceRecords.reduce((acc, item) => acc + (item.settingScore || 0), 0)
      )
      const currentBaseScore = this.turnToRightNumber(
        performanceRecords.reduce((acc, item) => acc + (item.baseScore || 0), 0)
      )

      // 计算差值，保留两位小数
      const settingScoreDiff = this.turnToRightNumber(settingScoreTotal - currentSettingScore)
      const baseScoreDiff = this.turnToRightNumber(baseScoreTotal - currentBaseScore)
      // 检查 allocationRatio 的总和是否为 100%
      const totalAllocationRatio = performanceRecords.reduce((acc, record) => acc + record.allocationRatio, 0)

      // 如果 allocationRatio 总和不等于 100，则不进行补差
      if (this.turnToRightNumber(totalAllocationRatio) !== 100) {
        console.warn('allocationRatio 总和不等于 100，无法进行补差')
        return
      }
      // 对 settingScore 的差值进行补差
      this.applyDifference(groupedRecords, groupKeys, settingScoreDiff, 'settingScore')

      // 对 baseScore 的差值进行补差
      this.applyDifference(groupedRecords, groupKeys, baseScoreDiff, 'baseScore')

      // 更新 this.params.performanceRecords（已经在原数组上操作，所以无需返回）
      performanceRecords.forEach((record) => {
        const baseScore = record.baseScore || 0 // 如果 baseScore 不存在，则默认为 0
        const settingScore = record.settingScore || 0 // 如果 settingScore 不存在，则默认为 0
        record.calcScore = this.turnToRightNumber(baseScore + settingScore) // 重新计算 calcScore，保留两位小数
      })

      // 打印重新计算的 calcScore 结果
      console.log('Recalculated performanceRecords:', this.params.performanceRecords)

      // 继续进行其他补差逻辑...

      // 更新 this.params.performanceRecords（已经在原数组上操作，所以无需返回）
      this.params.performanceRecords = JSON.parse(JSON.stringify(performanceRecords))
      console.log(' this.params.performanceRecords ', this.params.performanceRecords)
    },

    // 补差逻辑函数，保留两位小数
    applyDifference(groupedRecords, groupKeys, diff, scoreType) {
      if (diff === 0) {
        console.log(`${scoreType} 分配已完成，没有差值需要补`)
        return
      }

      let targetItem = null

      // 1. 找出只包含一个项的分组
      let singleGroup = groupKeys.filter((key) => groupedRecords[key].length === 1)

      if (singleGroup.length > 0) {
        // 如果有单项分组，选择 allocationRatio 最小的分组
        let minSingleGroup = singleGroup.reduce((minKey, key) => {
          return Number(key) < Number(minKey) ? key : minKey
        }, singleGroup[0])

        targetItem = groupedRecords[minSingleGroup][0] // 选择唯一的项
      } else {
        // 2. 如果没有单项分组，找出有多个项的分组
        let multiGroup = groupKeys.filter((key) => groupedRecords[key].length > 1)

        if (multiGroup.length > 0) {
          // 选择 allocationRatio 最小的分组
          let minMultiGroup = multiGroup.reduce((minKey, key) => {
            return Number(key) < Number(minKey) ? key : minKey
          }, multiGroup[0])

          // 在这个分组中选择最后一个项
          targetItem = groupedRecords[minMultiGroup][groupedRecords[minMultiGroup].length - 1]
        } else {
          // 如果所有分组都相同，则选择最后一个分组中的最后一个项
          let lastGroup = groupKeys[groupKeys.length - 1]
          targetItem = groupedRecords[lastGroup][groupedRecords[lastGroup].length - 1]
        }
      }

      if (targetItem) {
        console.log(
          `选择的项目为: ${targetItem.userId}, 当前 ${scoreType}: ${targetItem[scoreType]}, 需要补差: ${diff}`
        )

        // 修改 targetItem 的分数，并根据差值调整分配，保留两位小数
        targetItem[scoreType] = this.turnToRightNumber(targetItem[scoreType] + diff)
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.addPerformance {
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
    .repairContainer-title-total {
      font-size: 16px;
      color: #333333;
    }
  }

  .baseItem,
  .meritsItem {
    .item {
      background: #f4f7fd;
      border-radius: 5px;
      height: 40px;
      line-height: 40px;
      margin-top: 10px;
      font-size: 14px;
      white-space: nowrap;
      // position: relative;
      .itemTitle {
        margin-left: 20px;
        display: inline-block;
        width: 340px !important;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        font-size: 14px;
        font-weight: 400;
        color: #333333;
      }
      .item-scale {
        position: absolute;
        left: 200px;
      }

      .input {
        display: inline-block;
        vertical-align: top;
      }

      .itemInfo {
        // margin-left: 80px;
        vertical-align: top;
        position: relative;
        text-align: right;
      }

      .score {
        font-weight: bold;
        font-size: 16px;
        color: #4e7cff;
        text-align: right;
        position: absolute;
        width: 120px;
      }
      // 外包评分
      .outScore {
        font-weight: bold;
        font-size: 16px;
        color: #4e7cff;
        text-align: right;
        position: absolute;
        width: 162px;
      }

      .unit {
        font-size: 13px;
      }

      .performance-confirm {
        font-size: 12px;
        padding: 0 10px;
        color: #fff;
        border-radius: 4px;
        display: inline;
      }
    }
  }

  .collapse {
    padding: 0 20px;
    margin-bottom: 20px;
    .collapse-item {
      margin-bottom: 20px;
      cursor: pointer;
      width: 100%;
      background: linear-gradient(180deg, #f7f9fc 0%, rgba(247, 249, 252, 0) 100%);
      border-radius: 8px;
      border: 1px solid #dfe3ea;
      box-sizing: border-box;
      padding: 0 16px;
      transition: all 0.3s ease-in-out;

      &:nth-last-child(1) {
        margin-bottom: 0;
      }

      .item-action {
        height: 54px;
        display: flex;
        align-items: center;

        .el-icon-caret-right {
          font-size: 16px;
          color: #9ea4ab;
          transition: all 0.3s ease-in-out;
        }

        .el-icon-show {
          transform: rotate(90deg);
        }

        .item-action-title {
          font-weight: 600;
          font-size: 16px;
          color: #000000;
          padding-left: 10px;
          user-select: none;
        }

        .total-score {
          margin-left: auto;
          color: #666;
          font-size: 14px;
        }
      }

      .item-content {
        height: 0;
        overflow: hidden;
      }

      .item-content-show {
        height: auto;
        margin-bottom: 12px;
        border-bottom: none;
        border-radius: 5px;
      }
    }
  }
}
.reviseScore {
  margin-left: 50px;
}
.redColor {
  color: #f56c6c !important;
}
.greenColor {
  color: #67c23a !important;
}
.difference {
  position: absolute;
  right: -100px;
  text-align: right;
  width: 100%; /* 添加一个宽度，确保文本能正确对齐 */
}
/deep/ .el-icon-close {
  display: none !important;
}
.radio-textarea {
  margin-top: 10px;
}
/deep/.el-radio {
  margin-bottom: 10px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;

  .total-score {
    color: #666;
    font-size: 14px;
  }
}

/deep/ .el-collapse {
  border: none;

  .el-collapse-item__header {
    background-color: #f5f7fa;
    padding: 0 20px;
    height: 48px;
    line-height: 48px;
    border-radius: 4px;
    margin-bottom: 10px;
  }

  .el-collapse-item__content {
    padding: 10px 0;
  }
}

/deep/ .el-table {
  th {
    background-color: #f5f7fa;
    color: #606266;
    font-weight: 500;
    padding: 12px 0;
  }

  td {
    padding: 12px;
  }
}
</style>
