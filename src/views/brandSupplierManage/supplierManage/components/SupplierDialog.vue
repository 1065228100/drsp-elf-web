<template>
  <el-dialog
    custom-class="contentSettingDialog"
    :title="title"
    :visible.sync="visible"
    width="800px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :before-close="closeDialog"
  >
    <el-form ref="form" :disabled="isdisable" :model="form" :rules="rules" label-width="140px" v-loading="loading">
      <!-- 供应商编号 -->
      <!-- <el-form-item label="供应商编号：">
        <el-input v-model="form.code" disabled></el-input>
      </el-form-item> -->

      <!-- 供应商名称 -->
      <el-form-item label="供应商名称：" prop="supplierName">
        <el-input clearable v-model="form.supplierName" placeholder="请输入供应商名称"></el-input>
      </el-form-item>

      <!-- 供应商类别 -->
      <el-form-item label="供应商类别：" prop="supplierType">
        <el-select clearable style="width: 100%" v-model="form.supplierType" placeholder="请选择供应商类别">
          <el-option
            :label="item.label"
            :value="item.value"
            v-for="(item, index) in supplierTypeList"
            :key="index"
          ></el-option>
        </el-select>
      </el-form-item>
      <!-- 供应商账期 -->
      <el-form-item label="供应商账期：" prop="paymentDays">
        <el-input
          type="number"
          @blur="onChangeNum(form, 'paymentDays')"
          clearable
          v-model.number.trim="form.paymentDays"
          placeholder="请输入供应商账期"
        >
          <template slot="append">天</template>
        </el-input>
      </el-form-item>
      <!-- 联系人 + 电话 -->
      <!-- <el-row :gutter="20">
        <el-col :span="12"> -->
      <el-form-item label="供应商联系人：" prop="contact">
        <el-input clearable v-model="form.contact" placeholder="请输入供应商联系人"></el-input>
      </el-form-item>
      <!-- </el-col>
        <el-col :span="12"> -->
      <el-form-item label="供应商联系电话：" prop="tel">
        <el-input clearable v-model="form.tel" placeholder="请输入供应商联系电话"></el-input>
      </el-form-item>
      <!-- </el-col>
      </el-row> -->

      <!-- 地址 -->
      <el-form-item label="供应商地址：" prop="address">
        <el-input clearable v-model="form.address" placeholder="请输入供应商地址"></el-input>
      </el-form-item>

      <!-- 银行账号 -->
      <el-form-item label="银行账号：" prop="bankAccount">
        <el-input clearable v-model="form.bankAccount" placeholder="请输入银行账号"></el-input>
      </el-form-item>

      <!-- 开户银行 -->
      <el-form-item label="开户银行：" prop="bankName">
        <el-input clearable v-model="form.bankName" placeholder="请输入开户银行"></el-input>
      </el-form-item>

      <!-- 税号 -->
      <el-form-item label="税号：" prop="taxNumber">
        <el-input clearable v-model="form.taxNumber" placeholder="请输入税号"></el-input>
      </el-form-item>
      <!-- 税号 -->
      <el-form-item label="税率：" prop="taxRate">
        <el-input
          type="number"
          @blur="onChangeNum(form, 'taxRate')"
          clearable
          v-model.number.trim="form.taxRate"
          placeholder="请输入税率"
        >
          <template slot="append">%</template>
        </el-input>
      </el-form-item>
      <!-- 供应商货标编号 -->
      <el-form-item label="供应商货贯标编号：" prop="informationCode">
        <el-input clearable v-model="form.informationCode" placeholder="请输入供应商贯标编号"></el-input>
      </el-form-item>

      <!-- 是否有效 -->
      <el-form-item label="是否有效：" prop="status">
        <el-switch v-model="form.status" :active-value="1" :inactive-value="0" />
      </el-form-item>

      <!-- 供应商描述 -->
      <el-form-item label="供应商描述：" prop="supplierDesc">
        <el-input
          clearable
          type="textarea"
          placeholder="请输入供应商描述"
          :rows="3"
          v-model="form.supplierDesc"
        ></el-input>
      </el-form-item>

      <!-- 附件上传 -->
      <el-form-item label="附件上传：" prop="attachmentFiles">
        <file-upload
          :limit="9"
          accept=".rar,.zip,.doc,.docx,.pdf,.jpg,.png"
          btnName="上传文件"
          :file-list.sync="form.attachmentFiles"
          type="default"
          icon="el-icon-upload2"
        />
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer" style="text-align: right">
      <template v-if="!isdisable">
        <el-button @click="closeDialog">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </template>
      <template v-else>
        <el-button type="primary" @click="isdisable = false" v-hasPermission="'edit'">编辑</el-button>
      </template>
    </div>
  </el-dialog>
</template>

<script>
import { supplierCreate, supplierModify, supplierDetail } from '@/apis/settlementCenter'
import FileUpload from '@/views/inspectionOrder/inspectionProjects/component/fileUpload.vue'

export default {
  name: 'SupplierDialog',

  components: { FileUpload },
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    dialogData: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      loading: false,
      isdisable: true,
      form: {
        supplierName: '',
        supplierType: '',
        paymentDays: '',
        contact: '',
        tel: '',
        address: '',
        bankAccount: '',
        bankName: '',
        taxNumber: '',
        taxRate: '',
        informationCode: '',
        status: 1,
        supplierDesc: '',
        attachmentFiles: []
      },
      supplierTypeList: [
        {
          label: '安防',
          value: '安防'
        },
        {
          label: '物联网',
          value: '物联网'
        },
        {
          label: '对外合作',
          value: '对外合作'
        },
        {
          label: '其他',
          value: '其他'
        }
      ],
      rules: {
        supplierName: [{ required: true, message: '请输入供应商名称', trigger: 'blur' }],
        supplierType: [{ required: true, message: '请输入供应商类别', trigger: 'change' }],
        paymentDays: [{ required: true, message: '请输入供应商账期', trigger: 'blur' }],
        contact: [{ required: true, message: '请输入供应商联系人', trigger: 'blur' }],
        tel: [{ required: true, message: '请输入供应商联系电话', trigger: 'blur' }],
        address: [{ required: true, message: '请输入供应商地址', trigger: 'blur' }],
        bankAccount: [{ required: true, message: '请输入供应商银行账号', trigger: 'blur' }],
        bankName: [{ required: true, message: '请输入供应商开户银行', trigger: 'blur' }],
        // taxNumber: [{ required: true, message: '请输入供应商税号', trigger: 'blur' }],
        taxRate: [{ required: true, message: '请输入供应商税率', trigger: 'blur' }]
        // informationCode: [{ required: true, message: '请输入供应商货标编号', trigger: 'blur' }],
        // status: [{ required: true, message: '请选择是否有效', trigger: 'change' }]
      }
    }
  },
  computed: {
    title() {
      return this.isEdit ? '供应商信息' : '新建供应商'
    },
    isEdit() {
      return Object.values(this.dialogData).length > 0
    }
  },
  watch: {
    dialogData: {
      deep: true,
      immediate: true,
      handler(newVal) {
        // 监听dialogData 改变  当dialogData 有值时  禁用编辑按钮
        this.isEdit ? (this.isdisable = true) : (this.isdisable = false)
        // this.form = { ...newVal }
      }
    },
    async visible(newVal) {
      if (newVal && this.isEdit) {
        try {
          this.loading = true
          // 调用详情接口
          const res = await supplierDetail({ supplierId: this.dialogData.supplierId })
          res.attachmentFiles = res.attachmentFiles.map((item) => ({
            ...item,
            name: item.fileName
          }))
          this.form = { ...res }
        } catch (error) {
          error.errMsg && this.$message.error(error.errMsg)
        } finally {
          this.loading = false
        }
      }
    }
  },
  created() {},
  methods: {
    // 改变什么数量 type：绑定的字段
    onChangeNum(row, type) {
      // 判断输入的值是不是有效数字且大于0
      if (!row[type] || isNaN(Number(row[type])) || Number(row[type]) < 0) {
        this.$set(row, type, 0)
        return
      }
      // 四舍五入并确保为数字类型
      this.$set(row, type, Math.round(Number(row[type])))
    },
    submitForm() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          try {
            this.loading = true
            this.isEdit ? await supplierModify(this.form) : await supplierCreate(this.form)
            this.$message.success(`${this.isEdit ? '修改' : '新增'}成功！`)
            this.closeDialog()
            this.$emit('success')
          } catch (error) {
            error.errMsg && this.$message.error(error.errMsg)
          } finally {
            this.loading = false
          }
        }
      })
    },
    closeDialog() {
      this.$nextTick(() => {
        this.$refs['form'].resetFields()
      })
      // 清空表单数据，确保在新增模式下表单字段为空

      this.$emit('update:visible', false)
    }
  }
}
</script>

<style scoped></style>
