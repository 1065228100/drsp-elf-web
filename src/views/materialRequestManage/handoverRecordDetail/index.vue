<!-- 移交记录详情 -->
<template>
  <div>
    <div class="app-container" v-loading="pageLoading">
      <!-- 抬头标题 -->
      <el-page-header title="" content="移交记录详情" @back="goBack" />

      <el-divider></el-divider>
      <OrderHeader title="移交单" v-if="orderNo" :orderNo="orderNo" :status="status" :statusMap="flowStatusMap">
        <template #actions>
          <!-- <el-button size="small" type="primary" @click="handleExport">导出</el-button> -->
        </template>
      </OrderHeader>
      <el-form :disabled="true" label-width="140px" class="project-form">
        <!-- 发起移交人 & 所属服务站机构 & 移交类型-->
        <el-row :gutter="24">
          <el-col :span="8">
            <el-form-item label="发起移交人" prop="creatorName">
              <el-input clearable v-model="form.creatorName" placeholder="请输入发起移交人"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="所属服务站机构" prop="providerName">
              <el-input clearable v-model="form.providerName" placeholder="请输入所属服务站机构"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="移交类型" prop="flowTypeDesc">
              <el-input clearable v-model="form.flowTypeDesc" placeholder="请输入移交类型"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- 接收仓库 & 接收工程师 & 接收工程师服务站机构-->
        <el-row :gutter="24">
          <el-col :span="8">
            <el-form-item label="接收仓库" prop="warehouseName">
              <el-input clearable v-model="form.warehouseName" placeholder="请输入接收仓库"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="接收工程师" prop="receiveUserName">
              <el-input clearable v-model="form.receiveUserName" placeholder="请输入接收工程师"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="工程师服务站机构" prop="receiveUserProviderName">
              <el-input
                clearable
                v-model="form.receiveUserProviderName"
                placeholder="请输入接收工程师服务站机构"
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <div class="flex-space-between mb14">
          <div class="flex-start">
            <h3 style="mr20">清单列表：</h3>
            <!-- <el-button size="small"> <i class="el-icon-plus"></i>选择货品</el-button> -->
          </div>
          <div>货品总数：{{ allpyTotal }}</div>
        </div>

        <el-table class="mt20 mb20" :data="form.equipmentContents" style="width: 100%" border>
          <el-table-column prop="groupName" label="货品类型" min-width="120" />
          <el-table-column prop="equipmentName" label="货品名称" min-width="120" />
          <el-table-column prop="modelNumber" label="货品型号" min-width="120" />
          <el-table-column prop="brand" label="货品品牌" min-width="120" />
          <el-table-column prop="unit" label="单位" min-width="120" />
          <el-table-column prop="changeQuantity" label="出库数量" min-width="160"> </el-table-column>

          <el-table-column prop="name" label="序列号" min-width="120">
            <template slot-scope="{ row }">{{ row.serialFlag ? '是' : '否' }}</template>
          </el-table-column>
          <!-- <el-table-column prop="name" label="缩略图" min-width="120">
            <template slot-scope="{ row }">
              <el-button type="text" v-if="row.previewUrl" @click="handlePreview(row)">预览</el-button>
              <span v-else>--</span>
            </template>
          </el-table-column> -->
          <el-table-column prop="address" label="操作" width="100" fixed="right">
            <template slot-scope="{ row }">
              <el-button size="small" type="text" @click="handleView(row)" :disabled="false">查看</el-button>
            </template>
          </el-table-column>
        </el-table>
        <!-- 移交备注 -->
        <el-form-item label="移交备注">
          <el-input type="textarea" :rows="3" v-model="form.memo" class="full-width"></el-input>
        </el-form-item>

        <!-- 移交照片 -->
        <el-form-item label="移交照片">
          <div class="demo-image__preview">
            <template v-if="form.transferFileUrls && form.transferFileUrls.length">
              <el-image
                class="mr16 preview-image"
                v-for="url in form.transferFileUrls || []"
                :src="url"
                :preview-src-list="form.transferFileUrls || []"
                :key="url"
              >
              </el-image>
            </template>
            <span v-else>--</span>
          </div>
        </el-form-item>
      </el-form>

      <!-- 按钮 -->
      <!-- <div class="form-buttons">
        <el-button @click="goBack" class="cancel-btn">取消</el-button>
        <el-button type="primary" v-if="disabled" v-hasPermission="'edit'" @click="disabled = false" class="confirm-btn"
          >编辑</el-button
        >
        <el-button v-if="!disabled" @click="submitForm" class="confirm-btn">保存</el-button>
        <el-button type="primary" v-if="!disabled" @click="submitForm" class="confirm-btn">提交</el-button>
      </div> -->
    </div>

    <!-- 接收货品详情 -->
    <div class="app-container mt20 mb20">
      <div class="flex-space-between mb14">
        <div class="flex-start">
          <h3 style="mr20">接收货品详情</h3>
        </div>
      </div>
      <el-form ref="form" :model="form" :rules="rules" label-width="140px" class="project-form">
        <!-- 接收备注 -->
        <el-form-item label="接收备注" prop="acceptedMemo">
          <el-input
            v-if="status == 'READY_CONFIRM'"
            type="textarea"
            :rows="3"
            v-model="memo"
            placeholder="请输入接收备注"
            class="full-width"
          ></el-input>
          <el-input
            v-else
            type="textarea"
            :rows="3"
            disabled
            v-model="form.acceptedMemo"
            placeholder="请输入接收备注"
            class="full-width"
          ></el-input>
        </el-form-item>

        <el-form-item label="接收照片">
          <template v-if="status != 'READY_CONFIRM'">
            <template v-if="form.confirmFileUrls && form.confirmFileUrls.length">
              <el-image
                class="mr16 preview-image"
                v-for="url in form.confirmFileUrls || []"
                :src="url"
                :preview-src-list="form.confirmFileUrls || []"
                :key="url"
              >
              </el-image>
            </template>
            <span v-else>--</span>
          </template>
          <ImgUpload
            v-if="status == 'READY_CONFIRM'"
            :file-list.sync="srcList"
            :limit="9"
            accept=".jpg, .png"
            :fileSizeLimit="3"
          />
        </el-form-item>
      </el-form>
      <!-- 按钮 -->
      <div class="form-buttons">
        <el-button @click="goBack" class="confirm-btn">返回</el-button>
        <template v-if="status == 'READY_CONFIRM'">
          <el-button @click="closeOrder" class="confirm-btn">关闭移交</el-button>
          <el-button type="primary" @click="submitForm" class="confirm-btn">接受确认</el-button>
        </template>
      </div>
    </div>
    <!-- 货品详情弹窗 -->
    <goods-dialog
      :tableData="equipmentInfos"
      :warehouseId="warehouseId"
      :equipmentTypeId="equipmentTypeId"
      :warehouseEquipmentId="warehouseEquipmentId"
      :dialogVisible.sync="dialogVisible"
    />
    <!-- 图片预览 -->
    <el-image-viewer v-if="showViewer" :on-close="() => (showViewer = false)" :url-list="showImgList" />
  </div>
</template>

<script>
import ImgUpload from '@/components/imgUpload/mutiple'
import GoodsDialog from '@/views/materialRequestManage/handoverRecordDetail/components/GoodsDialog.vue'

import {
  getEquipmentTransferOrderDetail,
  confirmEquipmentTransferOrder,
  closeEquipmentFlowOrder
} from '@/apis/settlementCenter'
import OrderHeader from '@/views/materialRequestManage/materialRequestForm/components/OrderHeader.vue'
import { flowStatusMap } from '@/utils/enum'

export default {
  name: 'handoverRecordDetail',
  components: {
    // FileUpload,
    // ServiceScopeSelector,
    OrderHeader,
    ImgUpload,
    GoodsDialog,
    'el-image-viewer': () => import('element-ui/packages/image/src/image-viewer')
  },
  data() {
    return {
      srcList: [],
      flowStatusMap,
      form: {},
      rules: {},
      pageLoading: false,
      disabled: false,
      dialogVisible: false, // 弹窗显隐
      showImgList: [], // 预览图片列表
      showViewer: false, // 预览弹窗显隐
      memo: '',
      warehouseEquipmentId: '',
      warehouseId: '',
      equipmentTypeId: '',
      equipmentInfos: []
    }
  },
  created() {},
  mounted() {
    this.orderNo ? (this.disabled = true) : (this.disabled = false)
    this.getDetail()
  },
  computed: {
    status() {
      return this.form.flowStatus || ''
    },
    orderNo() {
      return this.$route.query.orderNo || ''
    },
    allpyTotal() {
      if (!this.form.equipmentContents) return 0
      return this.form.equipmentContents.reduce((total, item) => {
        return total + item.changeQuantity || 0
      }, 0)
    }
  },

  methods: {
    async closeOrder() {
      const memo = await this.$esPrompt({
        content: `是否关闭？`,
        title: '提示',
        inputName: '',
        rules: { value: [{ required: false, message: '关闭原因不能为空', trigger: 'blur' }] },
        maxlength: 120,
        labelWidth: '0px',
        inputType: 'textarea',
        placeholder: '请输入关闭原因',
        isShowCustomizeTitle: true
      })
      try {
        this.pageLoading = true
        await closeEquipmentFlowOrder({
          orderNo: this.orderNo,
          memo: memo
        })
        this.$message.success('关闭成功！')
        this.goBack()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.pageLoading = false
      }
    },
    handlePreview(row) {
      this.showImgList = [row.previewUrl]
      this.showViewer = true
    },
    handleView(row) {
      this.equipmentInfos = row.equipmentInfos.map((item) => ({
        ...item,
        equipmentName: row.equipmentName,
        equipmentTypeId: row.equipmentTypeId,
        groupId: row.groupId,
        groupName: row.groupName,
        modelNumber: row.modelNumber,
        brand: row.brand,
        unit: row.unit
      }))
      this.dialogVisible = true
      this.warehouseEquipmentId = row.warehouseEquipmentId
      this.warehouseId = row.warehouseId || ''
      this.equipmentTypeId = row.equipmentTypeId || ''
    },
    // 改变什么数量 type：绑定的字段
    onChangeNum(row, type) {
      // 判断输入的值是不是有效数字且大于0
      if (!row.applyNum || isNaN(Number(row.applyNum)) || Number(row.applyNum) <= 0) {
        this.$set(row, type, 1)
        return
      }
      // 四舍五入并确保为数字类型
      this.$set(row, type, Math.round(Number(row.applyNum)))
    },
    handleExport() {},
    goBack() {
      this.resetForm()
      this.$router.go(-1)
    },

    submitForm() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          // 这里可以调用接口提交数据
          try {
            this.pageLoading = true

            const params = {
              orderNo: this.orderNo,
              memo: this.memo,
              confirmFileUrls: this.srcList.map((item) => item.url),
              confirmFlag: true
            }
            await confirmEquipmentTransferOrder(params)
            this.$message.success('确认成功！')
            this.goBack()
          } catch (error) {
            error.errMsg && this.$message.error(error.errMsg)
          } finally {
            this.pageLoading = false
          }
        }
      })
    },
    resetForm() {
      this.$refs.form.resetFields()
    },

    async getDetail() {
      if (!this.orderNo) return
      try {
        this.pageLoading = true
        const data = await getEquipmentTransferOrderDetail({ orderNo: this.orderNo })
        // data.attachmentFiles = data.attachmentFiles.map((item) => {
        //   return {
        //     ...item,
        //     name: item.fileName
        //   }
        // })
        this.form = JSON.parse(JSON.stringify(data))
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.pageLoading = false
      }
    }
  }
}
</script>

<style scoped>
.app-container {
  box-sizing: border-box;
  padding: 20px;
  background-color: #fff;
  border-radius: 20px;
  height: auto !important;
}

.create-page {
  background: #fff;
  padding: 30px 35px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  border: 1px solid #e8eaec;
  width: 100%;
}

.project-form {
  margin-top: 20px;
  /* width: 80%; */
  /*  max-width: 1400px;*/
}

/* 表单整体行距 */
.el-form-item {
  margin-bottom: 24px;
}

/* 必填字段标识 */
.el-form-item.is-required .el-form-item__label::before {
  content: '*';
  color: #f56c6c;
  margin-right: 4px;
}

/* 输入框、下拉、日期统一高度和样式 */
.full-width {
  width: 100%;
}

.el-input,
.el-select,
.el-date-picker {
  width: 100%;
}

.el-input__inner,
.el-select .el-input__inner,
.el-date-editor .el-input__inner {
  height: 40px;
  line-height: 40px;
  border-radius: 6px;
  border: 1px solid #dcdfe6;
  transition: all 0.3s ease;
}

.el-input__inner:focus,
.el-select .el-input__inner:focus,
.el-date-editor .el-input__inner:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

/* 搜索按钮样式 */
.search-btn {
  background-color: #f5f7fa;
  border-color: #dcdfe6;
  color: #606266;
  border-radius: 0 6px 6px 0;
}

.search-btn:hover {
  background-color: #e4e7ed;
  border-color: #c0c4cc;
}

/* 签订机构选择器 */
.scope-selector {
  position: relative;
  display: flex;
  align-items: center;
}

.scope-link {
  font-weight: 500;
  color: #409eff;
  cursor: pointer;
  transition: color 0.3s ease;
}

.scope-line {
  flex: 1;
  height: 2px;
  background: linear-gradient(90deg, #f56c6c, transparent);
  margin-left: 10px;
  border-radius: 1px;
}

/* 文本域样式 */
.el-textarea .el-textarea__inner {
  border-radius: 6px;
  border: 1px solid #dcdfe6;
  transition: all 0.3s ease;
  resize: vertical;
}

.el-textarea .el-textarea__inner:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

/* 按钮区域 */
.form-buttons {
  /* text-align: center; */
  margin-top: 40px;
  padding-top: 30px;
  border-top: 1px solid #ebeef5;
}

.confirm-btn {
  /* background: linear-gradient(135deg, #409eff, #66b1ff);
  border: none;
  padding: 12px 30px;
  font-size: 14px;
  border-radius: 6px; */
  transition: all 0.3s ease;
}

.confirm-btn:hover {
  /* background: linear-gradient(135deg, #66b1ff, #409eff); */
  transform: translateY(-1px);
  /* box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3); */
}

/* 日期选择器样式 */
.el-date-editor {
  width: 100%;
}

.el-date-editor .el-range-separator {
  color: #909399;
}
.el-divider--horizontal {
  margin: 10px 0;
}
.preview-image {
  width: 120px;
  height: 120px;
  object-fit: cover;
}
</style>
