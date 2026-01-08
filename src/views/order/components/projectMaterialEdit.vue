<template>
  <div class="project-material-edit-component" v-cLoading="loading">
    <!--    <div class="hr"></div>-->
    <el-form size="small" label-position="left" label-width="80px">
      <el-form-item label="变更类型" v-if="!isEntry" label-width="80px">
        <el-radio-group v-model="editType" size="small">
          <el-radio-button label="add">材料追加</el-radio-button>
          <el-radio-button label="reduce">材料回退</el-radio-button>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="费用">
        <el-input type="number" v-model="fee" placeholder="请输入费用" class="fee-input" /><span>元</span>
      </el-form-item>
      <el-form-item label="材料"> </el-form-item>
      <el-form-item label-width="10px">
        <div class="material-line-title">
          <span>序号</span>
          <span class="flex-double">材料名称</span>
          <span class="flex-double">线型型号</span>
          <span>单位</span>
          <span class="flex-double">数量</span>
          <span class="flex-double">备注</span>
        </div>
        <template v-for="(key, index) in materialKeyList">
          <material-line :key="key" :serial="index" ref="materialLine" @onDelete="onDeleteLine(index)" />
        </template>
        <el-button type="primary" @click="tapAddLine" class="add-line-btn" size="small">添加一行</el-button>
      </el-form-item>
      <!--      <div class="hr"></div>-->
    </el-form>
    <div class="footer" slot="footer">
      <el-button type="primary" size="small" @click="tapSubmit">确认</el-button>
      <el-button type="default" @click="$emit('cancel')" size="small">取消</el-button>
    </div>
  </div>
</template>

<script>
import Utils from '@/utils'
import MaterialLine from './materialLine'
import ApiProject from '@/apis/project'
//申请材料的三种业务类型
const MaterialTypes = {
  entry: 0,
  add: 1,
  reduce: 2
}

export default {
  name: 'projectMaterialEdit',
  components: { MaterialLine },
  data() {
    return {
      fee: '0',
      editType: 'add',
      materialKeyList: [Utils.getRandomCode()],
      loading: false
    }
  },
  props: {
    isEntry: { type: Boolean, default: false },
    orderNo: { type: String, required: true }
  },
  computed: {
    materialType() {
      if (this.isEntry) {
        return MaterialTypes.entry
      }
      return this.editType === 'add' ? MaterialTypes.add : MaterialTypes.reduce
    }
  },
  methods: {
    onDeleteLine(index) {
      this.materialKeyList.splice(index, 1)
    },
    tapAddLine() {
      //点击添加一行
      this.materialKeyList.push(Utils.getRandomCode())
    },
    tapSubmit() {
      //获取值
      let nodes = this.$refs['materialLine']
      if (nodes && nodes.length) {
        let paramsList = []
        nodes.forEach((item) => {
          const backVal = item.getValues()
          backVal.complex && paramsList.push(backVal.value)
        })
        if (!paramsList.length) {
          this.$message.error('材料名称 与 线型型号 必填')
          return
        }
        this.loading = true
        ApiProject.applyMaterial({
          orderNo: this.orderNo,
          totalAmount: Utils.yuan2li(this.fee),
          type: this.materialType,
          items: paramsList
        })
          .then(() => {
            this.loading = false
            this.$message.success(this.isEntry ? '添加成功' : '编辑')
            this.$emit('success')
          })
          .catch((err) => {
            this.loading = false
            err.errMsg && this.$message.error(err.errMsg)
          })
      }
    }
  }
}
</script>

<style scoped lang="scss">
.material-line-title {
  display: flex;
  /*padding-left: 20px;*/
  background-color: #f3f5f6;
  padding: 5px 30px 5px 0;
  span {
    flex: 1;
    padding: 0 5px;
    &.flex-double {
      flex: 2;
    }
  }
}
.hr {
  border-top: 1px solid #ddd;
  padding-bottom: 10px;
}
.fee-input {
  width: auto;
}
.add-line-btn {
  margin: 20px 0;
}
</style>
