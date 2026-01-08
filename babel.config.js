module.exports = {
  "presets": [
    [
      "@babel/env",
      {
        "targets": {
          "edge": "17",
          "firefox": "60",
          "chrome": "67",
          "safari": "11.1"
        },
        "useBuiltIns": "entry"
      }
    ]
  ],
  plugins: [
    ["@babel/plugin-proposal-optional-chaining"]  //解析 可选链式语法
  ]
};

