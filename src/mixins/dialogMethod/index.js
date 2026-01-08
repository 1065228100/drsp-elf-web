export default {
  data() {
    return {
      dialogVisible: false,
      operType: 0
    };
  },
  created() {},
  computed: {
    getOperTypeName() {
      let mapList = ['创建', '编辑', '查看']
      return mapList[this.operType]
    },
    getOperTypeEnName() {
      let mapList = ['add', 'edit', 'view']
      return mapList[this.operType]
    },
  },
  watch: {
    addForm: {
      handler(val, oldVal) {
        if (!this.$refs['addForm']) {
          return
        }
        if (val && oldVal) {
          for (let key in val) {
            if (val[key]) {
              this.$refs['addForm'].clearValidate(key)
            }
          }
        }
      },
      deep: true
    }
  },
  methods: {
    validateTarget(targetName) {
      if (this.addForm[targetName]) {
        this.$nextTick(() => {
          this.addForm = JSON.parse(JSON.stringify(this.addForm))
          this.$refs["addForm"].clearValidate([targetName]);
        });
      }
    },
    changeSubmit() {
      this.isSubmitting = true
      setTimeout(() => {
        this.isSubmitting = false
      }, 1000);
    }
  }
};