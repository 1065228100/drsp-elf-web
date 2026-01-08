<!-- 值守中心管理-->
<template>
  <div class="main-page contentSetting dutyCenterList">
    <div style="display: flex">
      <!-- 左侧组织树 -->
      <OrgTree @selectOrg="selectOrg" placeholder="机构名称/网点"></OrgTree>
      <!-- 右侧内容区域 -->
      <div class="page-content">
        <!-- 值守中心管理部分 -->
        <div class="duty-center-section">
          <div class="section-header">
            <h2 class="section-title">值守中心管理</h2>
            <el-button type="primary" @click="handleAddCenter">
              <i class="el-icon-plus"></i>
              新建值守中心
            </el-button>
          </div>
          <!-- 值守中心卡片列表 -->
          <div class="center-card-list" v-loading="centerLoading">
            <div v-if="dutyCenterList.length === 0" class="empty-state">
              <i class="el-icon-box"></i>
              <p>暂无值守中心数据</p>
            </div>
            <div
              v-for="center in dutyCenterList"
              :key="center.centerId"
              class="center-card"
              :class="{ 'center-card-selected': selectedCenterId === center.centerId }"
              @click="handleSelectCenter(center)"
            >
              <div class="card-header">
                <h3 class="card-title">{{ center.centerName }}</h3>
                <div class="card-actions" @click.stop>
                  <el-button type="text" @click="handleEditCenter(center)">编辑</el-button>
                  <el-button type="text" @click="handleDeleteCenter(center)">删除</el-button>
                </div>
              </div>
              <div class="card-content">
                <div class="info-item">
                  <span class="label">所属组织：</span>
                  <span class="value">{{ center.providerName || '--' }}</span>
                </div>
                <div class="info-item">
                  <span class="label">地址：</span>
                  <span class="value">{{ center.address || '--' }}</span>
                </div>
                <div class="info-item">
                  <span class="label">联系人：</span>
                  <span class="value">{{ center.contact || '--' }}</span>
                </div>
                <div class="info-item">
                  <span class="label">联系电话：</span>
                  <span class="value">{{ center.tel || '--' }}</span>
                </div>
                <div class="info-item">
                  <span class="label">备注：</span>
                  <span class="value">{{ center.memo || '--' }}</span>
                </div>
              </div>
              <div class="card-footer">
                <el-tag type="primary" class="workstation-tag"> {{ center.stationCount || 0 }}个工位 </el-tag>
                <span class="create-time">更新于: {{ formatDateTime(center.modifyTime) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 分割线 -->
        <el-divider></el-divider>

        <!-- 值守工位部分 -->
        <div class="workstation-section">
          <div class="section-header">
            <h2 class="section-title">值守工位</h2>
            <el-button type="primary" :disabled="!selectedCenterId" @click="handleAddWorkstation">
              <i class="el-icon-plus"></i>
              新建工位
            </el-button>
          </div>
          <!-- 工位列表 -->
          <div class="workstation-content" v-loading="workstationLoading">
            <div v-if="!selectedCenterId" class="empty-state">
              <i class="el-icon-box"></i>
              <p>请先选择一个值守中心</p>
            </div>
            <el-table v-else-if="workstationList.length > 0" :data="workstationList" border style="width: 100%">
              <el-table-column prop="stationName" label="工位名称" min-width="150" />
              <el-table-column prop="status" label="状态" width="100" align="center">
                <template slot-scope="scope">
                  <el-tag :type="scope.row.status === 1 ? 'success' : 'info'">
                    {{ scope.row.status === 1 ? '启用' : '停用' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="memo" label="备注" min-width="150" />
              <el-table-column prop="modifyTime" label="更新时间" width="180">
                <template slot-scope="scope">
                  <span>{{ formatDateTime(scope.row.modifyTime) }}</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="150" fixed="right">
                <template slot-scope="scope">
                  <el-button type="text" @click="handleEditWorkstation(scope.row)">编辑</el-button>
                  <el-button type="text" @click="handleDeleteWorkstation(scope.row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
            <div v-else class="empty-state">
              <i class="el-icon-box"></i>
              <p>暂无工位数据</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 值守中心编辑/新增弹窗 -->
    <el-dialog
      custom-class="contentSettingDialog"
      :title="centerDialogTitle"
      :visible.sync="centerDialogVisible"
      width="800px"
      @close="handleCenterDialogClose"
    >
      <el-form ref="centerForm" :model="centerForm" :rules="centerFormRules" label-width="120px">
        <el-form-item label="值守中心名称：" prop="centerName">
          <el-input v-model="centerForm.centerName" placeholder="请输入值守中心名称" />
        </el-form-item>
        <el-form-item label="所属组织：" prop="providerId">
          <el-input v-model="centerForm.providerName" disabled />
        </el-form-item>
        <el-form-item label="省市区：" prop="areaId">
          <AreaSelection
            :province-id.sync="centerForm.provinceId"
            :city-id.sync="centerForm.cityId"
            :area-id.sync="centerForm.areaId"
            :value="centerForm.areaList"
            @input="handleAreaChange"
          />
        </el-form-item>
        <el-form-item label="详细地址：" prop="address">
          <el-input
            v-model="centerForm.address"
            type="textarea"
            :rows="2"
            placeholder="请输入详细地址"
            style="max-width: 400px"
          />
          <el-button
            icon="el-icon-location"
            style="margin-left: 10px; margin-top: 7px"
            type="text"
            :disabled="!centerForm.areaId"
            @click="selectPosition"
          >
            选择位置
          </el-button>
        </el-form-item>
        <el-form-item label="客户商租户：" prop="customerTenantId">
          <el-select
            v-model="centerForm.customerTenantId"
            placeholder="请选择客户商租户"
            clearable
            filterable
            style="width: 100%"
            @change="changeCustomerTenantId"
          >
            <el-option
              v-for="item in customerTenantList"
              :key="item.customerTenantId"
              :label="item.name"
              :value="item.customerTenantId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="客户机构：" prop="customerId">
          <el-cascader
            v-model="centerForm.customerId"
            placeholder="请选择客户机构"
            clearable
            filterable
            style="width: 100%"
            :options="customerTree"
            :props="{ label: 'name', checkStrictly: true, value: 'id', emitPath: false }"
          />
        </el-form-item>
        <el-form-item label="联系人：" prop="contact">
          <el-input v-model="centerForm.contact" placeholder="请输入联系人" />
        </el-form-item>
        <el-form-item label="联系电话：" prop="tel">
          <el-input v-model="centerForm.tel" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="备注：">
          <el-input v-model="centerForm.memo" type="textarea" :rows="3" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="centerDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleCenterSubmit">确定</el-button>
      </div>
    </el-dialog>

    <!-- 位置信息地图弹窗 -->
    <el-dialog
      custom-class="settingDialog"
      title="位置信息"
      :visible.sync="showBindAddress"
      width="1000px"
      append-to-body
    >
      <bind-map-address
        ref="bindMapAddressRef"
        v-if="showBindAddress"
        :area-code="centerForm.areaCode"
        :area-list="centerForm.areaList"
      />
      <span slot="footer">
        <el-button type="primary" @click="confirmMapAddress" size="small">确定</el-button>
        <el-button @click="showBindAddress = false" size="small">取消</el-button>
      </span>
    </el-dialog>

    <!-- 工位编辑/新增弹窗 -->
    <el-dialog
      custom-class="contentSettingDialog"
      :title="workstationDialogTitle"
      :visible.sync="workstationDialogVisible"
      width="600px"
      @close="handleWorkstationDialogClose"
    >
      <el-form ref="workstationForm" :model="workstationForm" :rules="workstationFormRules" label-width="120px">
        <el-form-item label="工位名称：" prop="stationName">
          <el-input v-model="workstationForm.stationName" placeholder="请输入工位名称" />
        </el-form-item>

        <el-form-item label="状态：" prop="status">
          <el-radio-group v-model="workstationForm.status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">停用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注：">
          <el-input v-model="workstationForm.memo" type="textarea" :rows="3" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="workstationDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleWorkstationSubmit">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import OrgTree from '@/components/orgTree/childTreeIndex.vue'
import AreaSelection from '@/components/areaSelection/index.vue'
import BindMapAddress from '@/components/bindMapAddress/index.vue'
import ApiInspection from '@/apis/inspection'
import { formatterDateTime } from '@/utils/util'
import {
  getDutyCenterList,
  createDutyCenter,
  modifyDutyCenter,
  deleteDutyCenter,
  getDutyStationList,
  createDutyStation,
  modifyDutyStation,
  deleteDutyStation
} from '@/apis/settlementCenter'
import dayjs from 'dayjs'

export default {
  name: 'dutyCenterList',
  components: {
    OrgTree,
    AreaSelection,
    BindMapAddress
  },
  props: {},
  data() {
    return {
      selectedOrgId: null, // 选中的组织ID
      selectedCenterId: null, // 选中的值守中心ID
      centerLoading: false,
      workstationLoading: false,
      dutyCenterList: [], // 值守中心列表
      workstationList: [], // 工位列表
      // 值守中心弹窗
      centerDialogVisible: false,
      centerDialogTitle: '新建值守中心',
      showBindAddress: false, // 地图弹窗显示
      customerTenantList: [], // 客户租户列表
      customerTree: [], // 客户机构树
      centerForm: {
        centerId: null,
        centerName: '',
        providerId: '',
        providerName: '',
        provinceId: '',
        cityId: '',
        areaId: '',
        areaList: [], // 省市区列表，用于地图组件
        areaCode: '', // 区代码，用于地图组件
        address: '', // 完整地址（前端拼接）
        pointInfo: null, // 位置信息
        customerTenantId: '',
        customerId: '',
        contact: '',
        tel: '',
        memo: ''
      },
      centerFormRules: {
        centerName: [{ required: true, message: '请输入值守中心名称', trigger: 'blur' }],
        areaId: [{ required: true, message: '请选择省市区', trigger: 'change' }],
        contact: [{ required: true, message: '请输入联系人', trigger: 'blur' }]
      },
      // 工位弹窗
      workstationDialogVisible: false,
      workstationDialogTitle: '新建工位',
      workstationForm: {
        stationId: null,
        stationName: '',
        status: 1,
        memo: '',
        centerId: null
      },
      workstationFormRules: {
        stationName: [{ required: true, message: '请输入工位名称', trigger: 'blur' }],
        status: [{ required: true, message: '请选择状态', trigger: 'change' }]
      }
    }
  },
  computed: {},
  watch: {
    selectedCenterId(newVal) {
      if (newVal) {
        this.getWorkstationList()
      } else {
        this.workstationList = []
      }
    }
  },
  created() {
    // 初始化时不需要加载数据，等待选择组织
    this.getCustomerServiceProviderList()
  },
  methods: {
    // 选择组织
    async selectOrg(org) {
      this.selectedOrgId = org.orgId || org.id
      this.centerForm.providerId = org.orgId || org.id
      this.centerForm.providerName = org.orgName || org.name
      this.selectedCenterId = null // 重置选中的中心
      await this.getDutyCenterList()
    },
    // 选择值守中心
    handleSelectCenter(center) {
      this.selectedCenterId = center.centerId
    },
    // 获取值守中心列表
    async getDutyCenterList() {
      if (!this.selectedOrgId) {
        this.dutyCenterList = []
        return
      }
      try {
        this.centerLoading = true
        const result = await getDutyCenterList({ providerId: this.selectedOrgId, includeChildAll: true })
        this.dutyCenterList = result || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.centerLoading = false
      }
    },
    // 获取工位列表
    async getWorkstationList() {
      if (!this.selectedCenterId) {
        this.workstationList = []
        return
      }
      try {
        this.workstationLoading = true
        const result = await getDutyStationList({ centerId: this.selectedCenterId })
        // 直接使用接口返回的字段
        this.workstationList = result || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.workstationLoading = false
      }
    },
    // 格式化时间
    formatDateTime(timestamp) {
      if (timestamp) {
        return dayjs(+timestamp).format('YYYY-MM-DD HH:mm:ss')
      }
      return '--'
    },
    // 新增值守中心
    handleAddCenter() {
      if (!this.selectedOrgId) {
        this.$message.warning('请先选择组织')
        return
      }
      this.centerDialogTitle = '新建值守中心'
      this.centerForm = {
        centerId: null,
        centerName: '',
        providerId: this.selectedOrgId,
        providerName: this.centerForm.providerName,
        provinceId: '',
        cityId: '',
        areaId: '',
        areaList: [],
        areaCode: '',
        address: '',
        pointInfo: null,
        customerTenantId: '',
        customerId: '',
        contact: '',
        tel: '',
        memo: ''
      }
      this.centerDialogVisible = true
    },
    // 编辑值守中心
    handleEditCenter(center) {
      this.centerDialogTitle = '编辑值守中心'
      // 解析pointInfo，如果是字符串则解析为对象
      let pointInfo = null
      if (center.pointInfo) {
        try {
          pointInfo = typeof center.pointInfo === 'string' ? JSON.parse(center.pointInfo) : center.pointInfo
        } catch (e) {
          pointInfo = null
        }
      }
      this.centerForm = {
        centerId: center.centerId,
        centerName: center.centerName,
        providerId: center.providerId || this.selectedOrgId,
        providerName: center.providerName || this.centerForm.providerName,
        provinceId: center.provinceId || '',
        cityId: center.cityId || '',
        areaId: center.areaId || '',
        areaList: [],
        areaCode: center.areaCode || '',
        address: center.address || '',
        pointInfo: pointInfo,
        customerTenantId: center.customerTenantId || '',
        customerId: center.customerId || '',
        contact: center.contact || '',
        tel: center.tel || '',
        memo: center.memo || ''
      }
      // 如果有省市区ID，需要加载对应的省市区列表
      if (center.areaId) {
        this.$nextTick(() => {
          this.loadAreaList()
        })
      }
      // 如果有客户租户ID，加载客户机构树
      if (center.customerTenantId) {
        this.getCustomerTree(center.customerTenantId)
      }
      this.centerDialogVisible = true
    },
    // 删除值守中心
    async handleDeleteCenter(center) {
      await this.$esConfirm({ content: `确定删除值守中心"${center.centerName}"吗？` })
      try {
        await deleteDutyCenter(center.centerId)
        this.$message.success('删除成功')
        await this.getDutyCenterList()
        if (this.selectedCenterId === center.centerId) {
          this.selectedCenterId = null
        }
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 值守中心弹窗关闭
    handleCenterDialogClose() {
      this.$refs.centerForm && this.$refs.centerForm.resetFields()
      this.showBindAddress = false
      this.customerTree = []
    },
    // 省市区变化
    handleAreaChange(areaList) {
      this.centerForm.areaList = areaList || []
      // 更新areaCode用于地图组件
      if (areaList && areaList.length > 0 && areaList[2]) {
        this.centerForm.areaCode = areaList[2].areaCode || ''
      } else {
        this.centerForm.areaCode = ''
      }
    },

    // 选择位置
    selectPosition() {
      if (!this.centerForm.areaId) {
        this.$message.warning('请先选择省市区')
        return
      }
      this.showBindAddress = true
      this.$nextTick(() => {
        if (this.$refs.bindMapAddressRef) {
          this.$refs.bindMapAddressRef.markerInfo = this.centerForm.pointInfo || null
        }
      })
    },
    // 确认地图地址
    confirmMapAddress() {
      if (!this.$refs.bindMapAddressRef.markerInfo || !this.$refs.bindMapAddressRef.markerInfo.location) {
        this.$message.info('请地图选择具体地址')
        return
      }
      this.showBindAddress = false
      const { fullAddress, location } = this.$refs.bindMapAddressRef.markerInfo
      this.centerForm.pointInfo = { fullAddress, location }
      // 更新详细地址
      this.centerForm.address = fullAddress
      // 更新完整地址
      this.updateFullAddress()
    },
    // 改变客户租户
    changeCustomerTenantId() {
      this.centerForm.customerId = ''
      this.customerTree = []
      if (this.centerForm.customerTenantId) {
        this.getCustomerTree(this.centerForm.customerTenantId)
      }
    },
    // 获取客户租户列表
    async getCustomerServiceProviderList() {
      try {
        const { result } = await ApiInspection.getCustomerServiceProviderList({})
        this.customerTenantList = result || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 获取客户机构树
    async getCustomerTree(customerTenantId) {
      try {
        const res = await ApiInspection.getTreeWithCustomerTenant({ customerTenantId })
        this.customerTree = res.result || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 加载省市区列表（用于编辑时回显）
    loadAreaList() {
      // 这里可以根据已有的provinceId, cityId, areaId来加载对应的列表
      // 由于AreaSelection组件会自动加载，这里只需要确保数据正确即可
    },
    // 值守中心提交
    async handleCenterSubmit() {
      this.$refs.centerForm.validate(async (valid) => {
        if (!valid) return
        try {
          // 直接使用接口字段
          const params = {
            centerName: this.centerForm.centerName || '',
            providerId: this.centerForm.providerId,
            provinceId: this.centerForm.provinceId || null,
            cityId: this.centerForm.cityId || null,
            areaId: this.centerForm.areaId || null,
            address: this.centerForm.address || '',
            pointInfo: this.centerForm.pointInfo ? JSON.stringify(this.centerForm.pointInfo) : null,
            customerTenantId: this.centerForm.customerTenantId || null,
            customerId: this.centerForm.customerId || null,
            contact: this.centerForm.contact || '',
            tel: this.centerForm.tel || '',
            memo: this.centerForm.memo || ''
          }

          if (this.centerForm.centerId) {
            // 修改时需要包含centerId
            params.centerId = this.centerForm.centerId
            await modifyDutyCenter(params)
          } else {
            // 创建时不需要centerId
            await createDutyCenter(params)
          }
          this.$message.success(this.centerForm.centerId ? '修改成功' : '创建成功')
          this.centerDialogVisible = false
          await this.getDutyCenterList()
        } catch (error) {
          error.errMsg && this.$message.error(error.errMsg)
        }
      })
    },
    // 新增工位
    handleAddWorkstation() {
      if (!this.selectedCenterId) {
        this.$message.warning('请先选择值守中心')
        return
      }
      this.workstationDialogTitle = '新建工位'
      this.workstationForm = {
        stationId: null,
        stationName: '',
        status: 1,
        memo: '',
        centerId: this.selectedCenterId
      }
      this.workstationDialogVisible = true
    },
    // 编辑工位
    handleEditWorkstation(workstation) {
      this.workstationDialogTitle = '编辑工位'
      this.workstationForm = {
        stationId: workstation.stationId,
        stationName: workstation.stationName,
        status: workstation.status,
        memo: workstation.memo || '',
        centerId: workstation.centerId || this.selectedCenterId
      }
      this.workstationDialogVisible = true
    },
    // 删除工位
    async handleDeleteWorkstation(workstation) {
      await this.$esConfirm({ content: `确定删除工位"${workstation.stationName}"吗？` })
      try {
        await deleteDutyStation(workstation.stationId)
        this.$message.success('删除成功')
        await this.getWorkstationList()
        await this.getDutyCenterList() // 刷新中心列表以更新工位数
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 工位弹窗关闭
    handleWorkstationDialogClose() {
      this.$refs.workstationForm && this.$refs.workstationForm.resetFields()
    },
    // 工位提交
    async handleWorkstationSubmit() {
      this.$refs.workstationForm.validate(async (valid) => {
        if (!valid) return
        try {
          // 直接使用接口字段
          const params = {
            providerId: this.selectedOrgId,
            centerId: this.workstationForm.centerId,
            stationName: this.workstationForm.stationName,
            status: this.workstationForm.status,
            memo: this.workstationForm.memo || ''
          }

          if (this.workstationForm.stationId) {
            // 修改时需要包含stationId
            params.stationId = this.workstationForm.stationId
            await modifyDutyStation(params)
          } else {
            // 创建时不需要stationId
            await createDutyStation(params)
          }
          this.$message.success(this.workstationForm.stationId ? '修改成功' : '创建成功')
          this.workstationDialogVisible = false
          await this.getWorkstationList()
          await this.getDutyCenterList() // 刷新中心列表以更新工位数
        } catch (error) {
          error.errMsg && this.$message.error(error.errMsg)
        }
      })
    }
  }
}
</script>

<style scoped lang="scss">
.dutyCenterList {
  padding: 0;
  .page-content {
    position: relative;
    flex: 1;
    padding: 20px;
    box-sizing: border-box;
    height: calc(100vh - 58px);
    overflow-y: auto;
  }

  .duty-center-section,
  .workstation-section {
    margin-bottom: 20px;
  }

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .section-title {
      font-size: 18px;
      font-weight: 600;
      color: #303133;
      margin: 0;
    }
  }

  // 值守中心卡片列表
  .center-card-list {
    display: flex;
    flex-wrap: nowrap;
    gap: 20px;
    min-height: 200px;
    overflow-x: auto;
    overflow-y: hidden;
    padding-bottom: 10px;

    // 自定义滚动条样式
    &::-webkit-scrollbar {
      height: 8px;
    }

    &::-webkit-scrollbar-track {
      background: #f5f5f5;
      border-radius: 4px;
    }

    &::-webkit-scrollbar-thumb {
      background: #c1c1c1;
      border-radius: 4px;

      &:hover {
        background: #a8a8a8;
      }
    }

    .empty-state {
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 0;
      color: #909399;
      flex-shrink: 0;

      i {
        font-size: 64px;
        margin-bottom: 16px;
        opacity: 0.3;
      }

      p {
        font-size: 14px;
        margin: 0;
      }
    }

    .center-card {
      width: 400px;
      min-width: 400px;
      flex-shrink: 0;
      background: #fff;
      border: 1px solid #e4e7ed;
      border-radius: 4px;
      padding: 20px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
      transition: all 0.3s;
      cursor: pointer;

      &:hover {
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
        border-color: #317dff;
      }

      &.center-card-selected {
        border-color: #317dff;
        box-shadow: 0 2px 8px rgba(49, 125, 255, 0.2);
      }

      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;
        padding-bottom: 12px;
        border-bottom: 1px solid #f0f0f0;

        .card-title {
          font-size: 16px;
          font-weight: 600;
          color: #303133;
          margin: 0;
        }

        .card-actions {
          .el-button {
            padding: 0;
            margin-left: 12px;
            color: #317dff;
            font-size: 14px;

            &:hover {
              color: #66b1ff;
            }
          }
        }
      }

      .card-content {
        .info-item {
          display: flex;
          margin-bottom: 12px;
          font-size: 14px;
          line-height: 1.5;

          .label {
            color: #606266;
            min-width: 80px;
            flex-shrink: 0;
          }

          .value {
            color: #303133;
            flex: 1;
            word-break: break-all;
          }
        }
      }

      .card-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 16px;
        padding-top: 12px;
        border-top: 1px solid #f0f0f0;

        .workstation-tag {
          font-size: 12px;
        }

        .create-time {
          font-size: 12px;
          color: #909399;
        }
      }
    }
  }

  // 工位列表
  .workstation-content {
    min-height: 200px;

    .empty-state {
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 100px 0;
      color: #909399;

      i {
        font-size: 64px;
        margin-bottom: 16px;
        opacity: 0.3;
      }

      p {
        font-size: 14px;
        margin: 0;
      }
    }
  }
}
</style>
