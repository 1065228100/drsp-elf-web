<template>
  <div>
    <!-- :title="`${getOperTypeName}指标`" -->
    <!--提示框-->
    <el-dialog
      :visible.sync="dialogVisible"
      :close-on-click-modal="false"
      width="520px"
      @close="clearInput"
      custom-class="contentSettingDialog"
      append-to-body
      :title="`${getOperTypeName}${titleName}指标`"
    >
      <el-form label-width="150px" label-position="right" size="small" :model="input" :rules="rules" ref="addForm">
        <el-form-item :label="`${titleName}指标名称：`" prop="name">
          <el-select
            v-model="input.name"
            v-if="orderType == 3 && tableType == 'base'"
            clearable
            :placeholder="`请选择${titleName}指标名称`"
            style="vertical-align: top; width: 100%"
          >
            <el-option v-for="item in namelist" :key="item.enumValue" :label="item.enumName" :value="item.enumValue" />
          </el-select>
          <el-input
            clearable
            :placeholder="`请输入指标名称`"
            v-model="input.name"
            maxlength="20"
            show-word-limit
            style="vertical-align: top; width: 100%"
            class="limitWord"
            v-else
          />
        </el-form-item>
        <el-form-item label="所属事项类型：" prop="relationId" v-if="orderType == 4">
          <el-select
            v-model="input.relationId"
            clearable
            :placeholder="`请选择所属事项类型`"
            style="vertical-align: top; width: 100%"
          >
            <el-option v-for="(item, index) in matterTypeList" :key="index" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="类型：" prop="policyType" v-if="orderType == '7'">
          <el-radio-group v-model="input.policyType">
            <el-radio label="REWARD">奖励</el-radio>
            <el-radio label="PUNISH">惩罚</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="orderType == '7' ? '基础奖惩值：' : '基础绩效值：'" prop="score">
          <el-input-number
            style="width: 60%"
            v-model="input.score"
            :min="0"
            :precision="2"
            placeholder="请输入基础绩效值"
          ></el-input-number>
        </el-form-item>
        <el-form-item label="比例值系数：" prop="scale">
          <el-input-number
            style="width: 60%"
            v-model="input.scale"
            :min="1"
            :precision="0"
            placeholder="请输入比例值系数"
          ></el-input-number>
        </el-form-item>
        <el-form-item label="备注：">
          <el-input
            maxlength="120"
            show-word-limit
            :rows="4"
            type="textarea"
            v-model="input.memo"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false" size="small">取消</el-button>
        <el-button type="primary" @click="submitForm()" size="small">确定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import dialogMethod from '@/mixins/dialogMethod/index.js'
import ApiOrder from '@/apis/order'
import ApiMatter from '@/apis/matter'
import ApiUser from '@/apis/user'

const getDefaultInput = () => ({
  name: '',
  relationId: null,
  score: 0,
  memo: '',
  scale: 1,
  policyType: 'REWARD'
})
export default {
  mixins: [dialogMethod],
  components: {},
  data() {
    return {
      input: getDefaultInput(),
      dialogVisible: false,
      rules: {
        name: [{ validator: this.validateInput, required: true, trigger: 'change' }],
        relationId: [{ required: true, message: '请选择所属事项类型', trigger: 'change' }],
        score: [{ required: true, message: '基础绩效值不能为空', trigger: 'change' }],
        scale: [{ required: true, message: '比例值系数不能为空', trigger: 'change' }],
        policyType: [{ required: true, message: '请选择奖惩类型', trigger: 'change' }]
      },
      labelList: {
        1: '维修',
        2: '工程',
        3: '巡检',
        4: '方案',
        6: '值守服务',
        7: '奖惩'
      },
      // namelist: ['总行大楼类', '分行大楼类', '支行大楼类', '普通网点类', '离行自助类'],
      namelist: [],
      itemlist: [],
      matterTypeList: []
    }
  },
  props: ['tableType', 'orderType'],
  computed: {
    titleName() {
      if (this.tableType == 'base') {
        return '基础'
      }
      if (this.orderType == '4') {
        return '事项'
        // if (this.tableType == 'setting') {
        //   return '方案'
        // }
        // if (this.tableType == 'setting2') {
        //   return '结算'
        // }
        // if (this.tableType == 'setting3') {
        //   return '工程'
        // }
      }
      return this.labelList[this.orderType]
    }
  },
  mounted() {
    this.getMatterTypeList()
    this.getDictionaryValueList()
  },
  methods: {
    async getDictionaryValueList() {
      const data = await ApiUser.getDictionaryValueList({ dictionaryCode: 'wd_lx' })
      // const branchTypesList = data || []
      // branchTypesList.forEach(v => {
      //   v.key = v.enumValue
      //   v.label = v.enumName
      // })
      this.namelist = data || []
      console.log('this.namelist', this.namelist)
    },
    clearInput() {
      setTimeout(() => {
        this.input = getDefaultInput()
      }, 500)
    },
    getMatterTypeList() {
      ApiMatter.matterTypeList({}).then((res) => {
        this.matterTypeList = res.result
      })
    },
    validateInput(rule, value, callback) {
      if (value === null || value === undefined || value === '') {
        callback(new Error(`${this.titleName}指标名称不能为空!`))
      }
      callback()
    },
    isEmpty(val) {
      return val === '' || val === null || val === undefined
    },
    // 新增自提点
    submitForm() {
      this.$refs['addForm'].validate((valid) => {
        if (valid) {
          let param = { orderType: this.orderType, ...this.input }
          // 如果选了巡检指标名称
          if (this.orderType == 3 && this.input.name) {
            let target = this.namelist.find((e) => {
              return e.enumValue == this.input.name
            })
            if (target) {
              param.relationCode = target.enumValue
              param.name = target.enumName
            }
          }
          if (this.tableType == 'base') param.type = 1
          if (this.tableType == 'setting') param.type = 0
          if (this.tableType == 'setting2') param.type = 0
          console.log('param', param)
          if (this.operType == 0) {
            ApiOrder.performanceTypeCreate({ ...param })
              .then((res) => {
                this.dialogVisible = false
                this.$message.success('新增成功')
                this.$emit('changeRow')
              })
              .catch((err) => {
                this.$log.error(err)
                err.errMsg && this.$message.error(err.errMsg)
              })
          } else {
            ApiOrder.performanceTypeModify({ ...param })
              .then((res) => {
                this.dialogVisible = false
                this.$message.success('修改成功')
                this.$emit('changeRow')
              })
              .catch((err) => {
                this.$log.error(err)
                err.errMsg && this.$message.error(err.errMsg)
              })
          }
        }
      })
    },
    setInitValue(data) {
      if (this.operType == 0) {
        this.input = getDefaultInput()
      } else {
        this.input = JSON.parse(JSON.stringify(data))
        if (!this.input.policyType) {
          this.$set(this.input, 'policyType', 'REWARD')
        }
      }
      setTimeout(() => {
        this.$refs.addForm.clearValidate()
      })
    }
  }
}
</script>
<style lang="scss" scope>
.detailDiv {
  font-size: 14px;
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  color: #333333;
}
</style>
