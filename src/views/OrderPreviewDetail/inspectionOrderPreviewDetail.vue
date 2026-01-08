<!-- 巡检工单预览详情 -->
<template>
  <el-dialog :visible="visible" class="orderPreviewDialog" top="1vh" width="900px" style="" :before-close="handleClose">
    <div class="orderPreviewDetail" v-loading="pageLoading">
      <div class="pageContent">
        <el-button type="primary" class="downloadFile" size="mini" @click="downloadFile">下载</el-button>
        <el-container>
          <el-header>
            <div class="header-content">
              <div class="header-info">
                <img :src="orderDetail.shareLink" alt="二维码" class="qr-code" />
                <h2 class="header-title">巡检服务单</h2>
                <div class="header-subtitle">数字化让运维变得更简单</div>
              </div>
            </div>
          </el-header>
          <el-main>
            <el-row justify="center">
              <el-col :span="20" class="center-content">
                <div class="table-container">
                  <table class="service-table narrower-table">
                    <tr>
                      <td class="label">单号</td>
                      <td class="value" colspan="5">{{ orderDetail.orderNo | filterStr }}</td>
                    </tr>
                    <tr>
                      <td colspan="6" class="section-title">服务机构</td>
                    </tr>
                    <tr>
                      <td class="label" colspan="1">客户商</td>
                      <td class="value" colspan="5">
                        {{ orderDetail.customerTenantName | filterStr }}
                      </td>
                    </tr>
                    <tr>
                      <td class="label" colspan="1">机构</td>
                      <td class="value" colspan="5">{{ orderDetail.customerName | filterStr }}</td>
                    </tr>
                    <tr>
                      <td class="label" colspan="1">地址</td>
                      <td class="value" colspan="5">{{ orderDetail.address | filterStr }}</td>
                    </tr>
                    <tr>
                      <td colspan="6" class="section-title">任务信息</td>
                    </tr>
                    <tr>
                      <td class="label" colspan="1">巡检任务</td>
                      <td class="value" colspan="2">{{ orderDetail.taskName | filterStr }}</td>
                      <td class="label" colspan="1">巡检周期</td>
                      <td class="value" colspan="2">{{ orderDetail.cycle | filterStr }}</td>
                    </tr>
                    <tr>
                      <td class="label" colspan="1">起止时间</td>
                      <td class="value" colspan="5">
                        {{ orderDetail.startTime | filterTime }}-{{ orderDetail.endTime | filterTime }}
                      </td>
                    </tr>
                    <tr>
                      <td class="label" colspan="1">路数</td>
                      <td class="value" colspan="5">
                        {{ orderDetail.checkList && orderDetail.checkList.contentNum | filterStr }}
                      </td>
                    </tr>
                    <tr>
                      <td colspan="6" class="section-title">服务信息</td>
                    </tr>
                    <tr>
                      <td colspan="6">
                        <table class="inner-table" v-if="deviceGroupList.length > 0">
                          <thead>
                            <tr>
                              <th>序号</th>
                              <th>巡检内容分组</th>
                              <th>巡检内容分项</th>
                              <th>巡检内容</th>
                              <th>是否合格</th>
                              <th>备注</th>
                            </tr>
                          </thead>
                          <tbody>
                            <!-- <tr v-for="(item, index) in deviceGroupList" :key="index">
                              <td style="width: 50px">{{ index + 1 }}</td>
                              <td>{{ item.groupName }}</td>
                              <td>{{ item.deviceTypeName }}</td>
                              <td>{{ item.contentName }}</td>
                              <td>{{ item.qualified }}</td>
                              <td>{{ item.referenceStandards }}</td>
                            </tr> -->
                            <template v-for="(group, groupIndex) in deviceGroupList">
                              <template v-for="(type, typeIndex) in group.deviceTypeList">
                                <template v-for="(item, itemIndex) in type.contentList">
                                  <tr>
                                    <template v-if="typeIndex === 0 && itemIndex === 0">
                                      <td :rowspan="getRowSpan(group)">
                                        {{ groupIndex + 1 }}
                                      </td>
                                    </template>
                                    <template v-if="typeIndex === 0 && itemIndex === 0">
                                      <td :rowspan="getRowSpan(group)">
                                        {{ group.name }}
                                      </td>
                                    </template>
                                    <template v-if="itemIndex === 0">
                                      <td :rowspan="type.contentList.length">
                                        {{ type.name }}
                                      </td>
                                    </template>
                                    <td>{{ item.name }}</td>
                                    <td>{{ item.qualified == 1 ? '是' : '否' }}</td>
                                    <td>--</td>
                                  </tr>
                                </template>
                              </template>
                            </template>
                          </tbody>
                        </table>
                        <div class="notImg" v-else>暂无服务信息</div>
                      </td>
                    </tr>
                    <tr>
                      <td class="label" colspan="1">巡检建议</td>
                      <td class="value" colspan="5">
                        {{ orderDetail.checkList && orderDetail.checkList.suggestion | filterStr }}
                      </td>
                    </tr>
                    <tr>
                      <td class="label" colspan="1">巡检路数</td>
                      <td class="value" colspan="5">
                        {{ orderDetail.checkList && orderDetail.checkList.contentNum | filterStr }}
                      </td>
                    </tr>
                    <tr>
                      <td class="label" colspan="1">工程师</td>
                      <td class="value" colspan="2">{{ orderDetail.engineerNames | filterStr }}</td>
                      <td class="label" colspan="1">完工时间</td>
                      <td class="value" colspan="2">{{ orderDetail.finishTime | filterTime }}</td>
                    </tr>
                    <tr>
                      <td class="label" colspan="1">服务商</td>
                      <td class="value" colspan="2">{{ orderDetail.tenantName | filterStr }}</td>
                      <td class="label" colspan="1">服务站点</td>
                      <td class="value" colspan="2">{{ orderDetail.providerName | filterStr }}</td>
                    </tr>
                    <tr>
                      <td class="label" colspan="1">收费类型</td>
                      <td class="value" colspan="5">
                        {{ orderDetail.settledNeedDesc | filterStr }}
                      </td>
                    </tr>
                    <tr>
                      <td colspan="6" class="section-title">巡检前图片</td>
                    </tr>
                    <tr>
                      <td colspan="6" class="value">
                        <el-row :gutter="20" justify="center">
                          <template v-if="orderDetail.checkList && orderDetail.checkList.beforeFileUrls.length > 0">
                            <el-col
                              v-for="(image, index) in orderDetail.checkList.beforeFileUrls"
                              :key="index"
                              :span="6"
                            >
                              <div class="image-container">
                                <img
                                  :src="image ? image : 'path/to/placeholder.jpg'"
                                  class="image"
                                  :alt="image ? '维修前图片' : '暂无图片'"
                                />
                              </div>
                            </el-col>
                          </template>
                          <div class="notImg" v-else>暂无图片</div>
                        </el-row>
                      </td>
                    </tr>
                    <tr>
                      <td colspan="6" class="section-title">巡检后图片</td>
                    </tr>
                    <tr>
                      <td colspan="6" class="value">
                        <el-row :gutter="20" justify="center">
                          <template v-if="orderDetail.checkList && orderDetail.checkList.afterFileUrls.length > 0">
                            <el-col
                              v-for="(image, index) in orderDetail.checkList.afterFileUrls"
                              :key="index"
                              :span="6"
                            >
                              <div class="image-container">
                                <img
                                  :src="image ? image : 'path/to/placeholder.jpg'"
                                  class="image"
                                  :alt="image ? '维修后图片' : '暂无图片'"
                                />
                              </div>
                            </el-col>
                          </template>
                          <div class="notImg" v-else>暂无图片</div>
                        </el-row>
                      </td>
                    </tr>
                    <tr>
                      <td colspan="6" class="section-title">器材信息</td>
                    </tr>
                    <tr>
                      <td colspan="6">
                        <table class="inner-table" v-if="mergeEquipments && mergeEquipments.length > 0">
                          <thead>
                            <tr>
                              <th>ID</th>
                              <th>器材名称</th>
                              <th>品牌</th>
                              <th>型号</th>
                              <th>数量</th>
                              <th>单位</th>
                              <th>备注</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr v-for="(item, index) in mergeEquipments" :key="index">
                              <td>{{ index + 1 }}</td>
                              <td>{{ item.name | filterStr }}</td>
                              <td>{{ item.brand | filterStr }}</td>
                              <td>{{ item.modelNumber | filterStr }}</td>
                              <td>{{ item.installQuantity | filterStr }}</td>
                              <td>{{ item.unit | filterStr }}</td>
                              <td>{{ item.memo | filterStr }}</td>
                            </tr>
                          </tbody>
                        </table>
                        <div class="notImg" v-else>暂无器材信息</div>
                      </td>
                    </tr>
                    <tr>
                      <td colspan="6" class="section-title">验收信息</td>
                    </tr>
                    <tr>
                      <td class="label" colspan="1">响应速度</td>
                      <td class="value" colspan="1">
                        <span v-if="orderDetail.commentInfo">
                          {{ orderDetail.commentInfo && orderDetail.commentInfo.speedStar }}
                        </span>
                        <span v-else>--</span>
                      </td>
                      <td class="label" colspan="1">服务态度</td>
                      <td class="value" colspan="1">
                        <span v-if="orderDetail.commentInfo">
                          {{ orderDetail.commentInfo && orderDetail.commentInfo.attitudeStar }}
                        </span>
                        <span v-else>--</span>
                      </td>
                      <td class="label" colspan="1">服务质量</td>
                      <td class="value" colspan="1">
                        {{ orderDetail.commentInfo && orderDetail.commentInfo.qualityStar }}
                        <span v-if="orderDetail.commentInfo"> </span>
                        <span v-else>--</span>
                      </td>
                    </tr>

                    <tr>
                      <td class="label" colspan="1">验收时间</td>
                      <td class="value" colspan="2">
                        {{ orderDetail.commentInfo && orderDetail.commentInfo.createTime | filterTime }}
                      </td>
                      <td class="label" colspan="1">验收人</td>
                      <td class="value" colspan="2">
                        {{ orderDetail.commentInfo && orderDetail.commentInfo.commentUserName | filterStr }}
                      </td>
                    </tr>
                    <tr>
                      <td class="label" colspan="1">验收说明</td>
                      <td class="value" colspan="5">
                        {{ orderDetail.commentInfo && orderDetail.commentInfo.sign | filterStr }}
                      </td>
                    </tr>
                    <tr>
                      <td class="label" colspan="1">电子签章</td>
                      <td class="value" colspan="5">
                        <img
                          style="width: 200px"
                          v-if="orderDetail.commentInfo && orderDetail.commentInfo.signUrl"
                          :src="orderDetail.commentInfo.signUrl"
                          alt=""
                        />
                        <div class="notImg" v-else>暂无图片</div>
                      </td>
                    </tr>
                  </table>
                </div>
              </el-col>
            </el-row>
          </el-main>
        </el-container>
      </div>
    </div>
  </el-dialog>
</template>

<script>
import dayjs from 'dayjs'
import downLoadFile from '@/utils/downLoadFile'
import ApiRepair from '@/apis/repair'

export default {
  name: 'inspectionOrderPreviewDetail',
  components: {},
  props: {
    visible: Boolean,
    orderNo: String,
    customerQueryFlag: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      dayjs,
      orderDetail: {}, // 订单预览数据
      pageLoading: false // 页面加载中,
    }
  },
  filters: {
    filterStr(val) {
      return val ? (typeof val === 'string' ? val.replace('农行-', '') : val) : '--'
    },
    // 时间
    filterTime(val) {
      return val ? dayjs(+val).format('YYYY-MM-DD HH:mm:ss') : '--'
    }
  },
  computed: {
    mergeEquipments() {
      const mergeEquipments = this.orderDetail.mergeEquipments

      // 检查 mergeEquipments 是否为 undefined 或 null
      if (!mergeEquipments) {
        return []
      }

      // 确保 mergeEquipments 是一个数组
      if (!Array.isArray(mergeEquipments)) {
        console.error('mergeEquipments is not an array')
        return []
      }

      if (this.customerQueryFlag) {
        return mergeEquipments.filter((item) => item.settled === true)
      }

      return mergeEquipments
    },
    backUrl() {
      return this.$route.query.back || ``
    },
    // orderNo() {
    //   return this.$route.query.orderNo
    // }
    deviceGroupList() {
      return (this.orderDetail.checkList && this.orderDetail.checkList.deviceGroupList) || []
      // 处理数据，将每个分组的设备类型和内容扁平化，并计算 rowspan
      const processedData =
        this.orderDetail.checkList &&
        this.orderDetail.checkList.deviceGroupList
          .map((group) => {
            return group.deviceTypeList
              .map((device) => {
                // 存储每个内容出现的次数
                const contentMap = {}
                const flattenedContentList = device.contentList.map((content) => {
                  const key = content.name // 使用内容名称作为唯一标识
                  if (!contentMap[key]) {
                    contentMap[key] = { count: 0, content }
                  }
                  contentMap[key].count++

                  return content
                })

                // 返回的数据中包含每一行需要显示的信息
                return flattenedContentList.map((content) => {
                  return {
                    groupName: group.name,
                    deviceTypeName: device.name,
                    contentNo: content.contentNo,
                    contentName: content.name,
                    qualified: content.qualified === 1 ? '是' : '否',
                    referenceStandards: content.referenceStandards || '-'
                  }
                })
              })
              .flat() // 展平数组，确保结果是单层数组
          })
          .flat() // 再次展平，以得到最终的单层数组

      return processedData || []
    }
  },
  watch: {},
  created() {
    this.getOrderPreview() // 获取订单预览数据
  },
  methods: {
    getRowSpan(group) {
      return group.deviceTypeList.reduce((total, type) => total + type.contentList.length, 0)
    },
    async downloadFile() {
      await downLoadFile('/api/drsp_elf/bank/order/preview', `巡检-${this.orderNo}.pdf`, 'POST', {
        orderNo: this.orderNo,
        settled: this.customerQueryFlag ? true : null
      })
    },
    // 获取订单预览数据
    async getOrderPreview() {
      try {
        this.pageLoading = true
        const res = await ApiRepair.orderPreviewPublic({ orderNo: this.orderNo })
        this.orderDetail = res
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.pageLoading = false
      }
    },
    backToLastPage() {
      this.$router.push(this.backUrl)
    },
    handleClose() {
      this.$emit('update:visible', false)
    },
    getTotalContentCount(deviceTypeList) {
      let totalCount = 0
      deviceTypeList.forEach((device) => {
        totalCount += device.contentList.length
      })
      return totalCount
    }
  }
}
</script>

<style scoped lang="scss">
/deep/.orderPreviewDialog {
  margin-top: 0vh !important;
}
.pageContent {
  margin: 20px 20px 10px 20px;
  // margin: 20px;
  padding: 20px;
  background-color: #fff;
  height: calc(100vh - 56px - 30px);
  height: 85vh;
  overflow-y: auto;
  position: relative;
}
.orderPreviewDetail {
  background: transparent !important;
}
el-header {
  background-color: #3a3f51;
  color: #ffffff;
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.header-content {
  display: flex;
  align-items: center;
  width: 100%;
}
.qr-code {
  width: 80px;
  height: 80px;
  margin-right: 20px;
  position: absolute;
  left: 16px;
  // top: 22px;
}
.header-title {
  margin: 0 auto;
  font-size: 24px;
  margin-bottom: 50px;
}
.header-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  text-align: right;
  margin: 0 auto;
  width: 80%;
  position: relative;
}
.header-subtitle {
  font-size: 14px;
  color: #cccccc;
  position: absolute;
  right: 16px;
  top: 50px;
}
.table-container {
  margin-bottom: 25px;
  text-align: center;
}
.service-table {
  width: 80%;
  margin: auto;
  border-collapse: collapse;
  table-layout: fixed;
}
.service-table td,
.service-table th {
  border: 1px solid #dcdcdc;
  padding: 10px;
  text-align: left;
  word-wrap: break-word;
}
.section-title {
  background-color: #d0cece;
  font-weight: bold;
  text-align: center;
  padding: 10px;
}
.label {
  // width: 7%;
  // background-color: #f0f0f0;
  font-weight: bold;
}
.value {
  // width: 35%;
}
.inner-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
}
.inner-table th,
.inner-table td {
  border: 1px solid #dcdcdc;
  padding: 8px;
  text-align: center;
}
.image-container {
  text-align: center;
  padding: 10px;
}
.image {
  border: 1px solid #dcdcdc;
  padding: 5px;
  max-width: 100%;
  height: auto;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
.repair-info {
  margin-top: 20px;
}
.repair-section {
  margin-bottom: 20px;
}
.repair-title {
  font-weight: bold;
  text-align: center;
  margin-bottom: 10px;
}
.center-content {
  display: flex;
  align-items: center;
  justify-content: center;
}
/deep/ .el-col-20 {
  width: unset;
}
/deep/ .el-rate {
  // white-space: nowrap;
}
.notImg {
  text-align: center;
}
.downloadFile {
  position: absolute;
  right: 20px;
}
/*****.center-content */
.inner-table {
  border-collapse: collapse;
  width: 100%; /* 确保表格占满宽度 */
  text-align: center; /* 居中对齐所有文本 */
}
.inner-table th,
.inner-table td {
  border: 1px solid #ddd; /* 添加边框 */
  padding: 8px; /* 添加内边距 */
  vertical-align: middle; /* 垂直居中对齐 */
}
.inner-table th {
  background-color: #f2f2f2; /* 表头背景色 */
  font-weight: bold; /* 表头加粗 */
}
</style>
