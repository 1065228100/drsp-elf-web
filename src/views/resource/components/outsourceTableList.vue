<template>
  <div class="person-outsource-list-component">
    <div class="filter-line-container">
      <el-form class="filter-line-form" size="small">
        <el-form-item prop="area">
          <area-selection
            :province-id.sync="listQuery.province"
            :city-id.sync="listQuery.city"
            :area-id.sync="listQuery.area"
          />
        </el-form-item>
        <el-form-item prop="source">
          <el-select v-model="listQuery.source" placeholder="选择来源" clearable>
            <el-option
              v-for="(item, index) in sourceList"
              :key="index"
              :label="item.value"
              :value="item.code"
            />
          </el-select>
        </el-form-item>
        <el-form-item prop="status">
          <el-select v-model="listQuery.status" placeholder="选择状态" clearable>
            <el-option
              v-for="(item, index) in checkStatusList"
              :key="index"
              :label="item.value"
              :value="item.code"
            />
          </el-select>
        </el-form-item>
        <el-form-item prop="blur">
          <el-input placeholder="企业名称、经办人、法人、省份证号" v-model="listQuery.blur"/>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="tapSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </div>
    <div class="table-box">
      <elf-table
        :column-rules="tableRule"
        :data="list"
        bold-head
        align="left"
        :loading="tableLoading"
      >
        <template slot-scope="scope" slot="employeeNum">
          <el-button @click="linkEmployeeList(scope.row)" type="text">{{ scope.cell }}</el-button>
        </template>
        <template slot="operation" slot-scope="scope">
          <el-button
            type="text"
            @click="tapLookDetail(scope.row)"
            v-hasPermission="type === 'person' ? 'viewPersonOutsource' : 'viewClientOutsource'"
          >查看</el-button>
          <el-button
            type="text"
            v-if="scope.row.status !== 2"
            @click="tapEdit(scope.row)"
            v-hasPermission="type === 'person' ? 'editPersonOutsource' : 'editClientOutsource'"
          >编辑</el-button>
          <el-button
            type="text"
            v-if="scope.row.status === 1"
            @click="audit(scope.row)"
            v-hasPermission="type === 'person' ? 'reviewPersonOutsource' : 'reviewClientOutsource'"
          >审核</el-button>
        </template>
      </elf-table>
      <pagination
        :total="total"
        :pageNo.sync="listQuery.pageNo"
        :pageSize.sync="listQuery.pageSize"
        @pageChange="queryList"
      />
    </div>
    <el-dialog
      :title="'审核结果'"
      :visible.sync="auditDialog.show"
      custom-class="contentSettingDialog"
      :close-on-click-modal="false"
    >
      <el-form label-width="120px" v-cLoading="auditDialog.loading">
        <el-form-item label="审核结果:" size="small">
          <el-radio-group v-model="auditDialog.auditResult">
            <el-radio :label="2">通过</el-radio>
            <el-radio :label="3">拒绝</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="tapAudit">确认</el-button>
          <el-button type="default" @click="auditDialog.show = false">取消</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import AreaSelection from '../../../components/areaSelection/index'
import Utils from '@/utils'
import ApiOutsource from '@/apis/outsource'
import ElfTable from '../../../components/elfTable/index'
import Pagination from '../../../components/pagination/index'
import { OutsourceStatusList } from '../../../config/enums'

const OutsourceOriginList = [
  { code: 1, desc: '外包商来源', id: '41', pid: '0', type: 'OutsourcerSource', value: '后台备案' },
  { code: 2, desc: '外包商来源', id: '42', pid: '0', type: 'OutsourcerSource', value: '申请备案' }
]

const enterpriseOutsourceRules = [
  { label: '企业名称', prop: 'name', width: '140px', fixed: true },
  { label: '经办人', prop: 'operator' },
  { label: '经办人手机号', prop: 'operatorPhone' },
  { label: '企业法人', prop: 'legal' },
  { label: '联系地址', prop: 'address', render: (val) => Utils.getPCAAddress(val) },
  { label: '详细地址', prop: 'address', render: (val) => Utils.getDetailAddress(val) },
  {
    label: '来源',
    prop: 'source',
    render: (val) => {
      let item = OutsourceOriginList.find((item) => item.code === val)
      return item && item.value
    }
  },
  { label: '员工数', prop: 'employeeNum', slot: true },
  {
    label: '状态',
    prop: 'status',
    render: (val) => {
      let item = OutsourceStatusList.find((item) => item.code === val)
      return item && item.value
    }
  },
  { label: '添加时间', prop: 'createTime', render: (val) => Utils.timeFormat(val, 'YYYY-MM-DD HH:mm'), width: '140px' },
  { label: '操作', prop: 'operation', slot: true, width: '160px', fixed: 'right' }
]
const personOutsourceRules = [
  { label: '姓名', prop: 'name' },
  { label: '联系手机号', prop: 'phone' },
  { label: '身份证号', prop: 'cardNo' },
  { label: '联系地址', prop: 'address', render: (val) => Utils.getPCAAddress(val) },
  { label: '详细地址', prop: 'address', render: (val) => Utils.getDetailAddress(val) },
  { label: '员工数', prop: 'employeeNum', slot: true },
  {
    label: '来源',
    prop: 'source',
    render: (val) => {
      let item = OutsourceOriginList.find((item) => item.code === val)
      return item && item.value
    }
  },
  {
    label: '状态',
    prop: 'status',
    render: (val) => {
      let item = OutsourceStatusList.find((item) => item.code === val)
      return item && item.value
    }
  },
  { label: '添加时间', prop: 'createTime', render: (val) => Utils.timeFormat(val, 'YYYY-MM-DD HH:mm'), width: '140px' },
  { label: '操作', prop: 'operation', slot: true, width: '160px', fixed: 'right' }
]
export default {
  name: 'outsourceTableList',
  components: { Pagination, ElfTable, AreaSelection },
  data() {
    return {
      list: [],
      total: 0,
      tableLoading: false,
      checkStatusList: OutsourceStatusList,
      sourceList: OutsourceOriginList,
      listQuery: {
        province: '',
        city: '',
        area: '',
        source: '',
        status: '',
        blur: '',
        pageNo: 1,
        pageSize: 10
      },
      auditDialog: {
        show: false,
        auditResult: true, //默认审核通过
        row: null,
        loading: false
      }
    }
  },
  watch: {
    type() {
      this.queryList()
    }
  },
  props: {
    //默认是 person，可选 client
    type: {
      type: String,
      default: 'person'
    }
  },
  computed: {
    tableRule() {
      if (this.type === 'person') {
        return personOutsourceRules
      }
      return enterpriseOutsourceRules
    }
  },
  mounted() {
    this.queryList()
  },
  methods: {
    /**
     * @author: huimingchen, 2020-05-13
     * des: 点击搜索
     */
    tapSearch() {
      this.listQuery.pageNo = 1
      this.queryList()
    },
    tapEdit(row) {
      if (this.type === 'person') {
        this.$perHistory.push({
          key: this.$pathKeys.PersonOutsourceAddEdit,
          query: { outsourcerId: row.id, isEdit: 1 }
        })
      } else {
        this.$perHistory.push({
          key: this.$pathKeys.ClientOutsourceAddEdit,
          query: { outsourcerId: row.id, isEdit: 1 }
        })
      }
    },
    tapAudit() {
      //提交审核
      this.auditDialog.loading = true
      ApiOutsource.outsourceAudit({
        outsourcerId: this.auditDialog.row.id,
        status: this.auditDialog.auditResult
      })
        .then(() => {
          this.auditDialog.loading = false
          this.$message.success('编辑成功')
          this.auditDialog.show = false
          this.auditDialog.row = null
          this.queryList()
        })
        .catch((err) => {
          this.auditDialog.loading = false

          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    //点击查看想起请
    tapLookDetail(row) {
      this.$log('查看详情', row)
      if (this.type === 'person') {
        this.$perHistory.push({ key: this.$pathKeys.PersonnelOutsourceDetail, query: { outsourcerId: row.id } })
      } else {
        this.$perHistory.push({ key: this.$pathKeys.ClientOutsourceDetail, query: { outsourcerId: row.id } })
      }
    },
    /**
     * @author: huimingchen, 2020-05-13
     * des: query 列表
     */
    queryList() {
      this.tableLoading = true
      const queryPromise =
        this.type === 'person' ? ApiOutsource.personnelOutsourceList : ApiOutsource.enterpriseOutsourceList
      queryPromise(this.listQuery)
        .then((res) => {
          this.tableLoading = false
          this.list = res.result
          this.total = res.total
        })
        .catch((err) => {
          this.tableLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    /**
     * @author: huimingchen, 2020-05-13
     * des: 审核
     */
    audit(row) {
      this.auditDialog.row = row
      this.auditDialog.auditResult = 2 //默认审核通过
      this.auditDialog.show = true
    },
    /**
     * @author: huimingchen, 2020-05-13
     * des: 查看企业员工列表
     */
    linkEmployeeList(row) {
      this.$log('查看员工列表', row)
      if (row.status === 2) {
        this.$perHistory.push({
          key: this.$pathKeys.EmployeeList,
          query: {
            outsourceName: row.name,
            outsourceId: row.id,
            type: this.type
          }
        })
      } else {
        this.$message.error('审核成功后可编辑员工')
      }
    }
  }
}
</script>

<style scoped></style>
