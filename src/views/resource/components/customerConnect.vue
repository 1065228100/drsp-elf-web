<template>
  <div class="customer-connect-component" v-cLoading="loading">
    <el-form size="small" inline>
      <el-form-item label="选择省份:">
        <area-selection level="province" :province-id.sync="listQuery.province" />
      </el-form-item>
      <el-form-item label="关键字:"><el-input v-model="listQuery.fuzzyName" placeholder="请输入"/></el-form-item>
      <el-form-item><el-button @click="tapSearch" type="primary">搜索</el-button></el-form-item>
    </el-form>
    <div class="content">
      <label class="choice-title">
        请选择<span v-if="checkCustomer"> ({{ checkCustomer.name }})</span>
      </label>
      <div class="tree-content">
        <el-tree
          ref="tree"
          :data="treeList"
          :props="treeProps"
          check-strictly
          node-key="id"
          show-checkbox
          lazy
          :load="loadNode"
          @check="checkNode"
        />
      </div>
    </div>
    <div class="submit-line">
      <el-button type="primary" size="small" @click="tapConfirm">确定</el-button>
      <el-button @click="$emit('cancel')" size="small">取消</el-button>
    </div>
  </div>
</template>

<script>
import AreaSelection from '../../../components/areaSelection/index'
import ApiCustomer from '@/apis/customer'
export default {
  name: 'customerConnect',
  components: { AreaSelection },
  data() {
    return {
      listQuery: {
        province: '',
        fuzzyName: ''
      },
      customerInfo: {},
      treeList: [],
      loading: false,
      checkCustomer: ''
    }
  },
  props: {
    id: String | Number,
    parentSyncStatus: Number
  },
  computed: {
    treeProps() {
      return {
        label: 'name',
        isLeaf: (data, node) => !(node && node.data.hasChildren)
      }
    }
  },
  methods: {
    //点击查询客户
    queryCustomer(parentId, resolve) {
      ApiCustomer.bankChildrenList({
        ...this.listQuery,
        parentId
      })
        .then((res) => {
          resolve(res.result || [])
        })
        .catch((err) => {
          if (resolve) {
            resolve([])
          }
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    queryCustomerWithParentId(parentId, resolve) {
      this.loading = true
      ApiCustomer.backChildrenWithParent({
        ...this.listQuery,
        parentId
      })
        .then((res) => {
          this.loading = false
          this.treeList = res.result || []
          resolve && resolve(res.result || [])
        })
        .catch((err) => {
          resolve && resolve([])
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    tapSearch() {
      this.checkCustomer = ''
      this.queryCustomerWithParentId(this.id)
    },
    checkNode(data) {
      if (this.treeList && this.treeList.length) {
        this.$refs.tree.setCheckedKeys([data.id])
        this.checkCustomer = data
      }
    },
    tapConfirm() {
      if (this.checkCustomer) {
        this.$emit('confirm', this.checkCustomer)
      } else {
        this.$message.info('请选择客户')
      }
    },
    loadNode(node, resolve) {
      if (node.data && node.data.id) {
        this.queryCustomer(node.data.id, resolve)
      } else {
        this.queryCustomerWithParentId(this.id, resolve)
      }
    }
  }
}
</script>

<style scoped lang="scss">
.customer-connect-component {
  .content {
    margin: 20px 0;

    /*position: relative;*/
    .tree-content {
      padding: 10px 30px;
      max-height: 600px;
      overflow-y: scroll;
    }
    .choice-title {
      font-size: 16px;
      span {
        padding-left: 10px;
      }
    }
  }
  .submit-line {
  }
}
</style>
