const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

// 修改为你的目标路径
const SOURCE_DIST_PATH = path.resolve('dist') // 源 dist 目录路径
const TARGET_REPO_PATH = path.resolve('../drsp-elf-web-dist') // 目标仓库路径（相对路径）

// 检查路径是否存在
function checkPathExists(pathToCheck) {
  if (!fs.existsSync(pathToCheck)) {
    console.error(`路径不存在: ${pathToCheck}`)
    process.exit(1)
  }
}

// 执行 Git 命令
function execGitCommand(command, cwd) {
  try {
    execSync(command, { stdio: 'inherit', cwd })
  } catch (error) {
    console.error(`Git 命令执行失败: ${command}`, error.message)
    process.exit(1)
  }
}

// 上传分支（如 test 或 master）
function uploadDist(branch, commitMessage) {
  console.log(`切换到分支 ${branch} 并推送更改...`)

  const targetRepoPath = TARGET_REPO_PATH
  checkPathExists(targetRepoPath)

  // 进入目标文件夹并切换分支
  execGitCommand(`git checkout -B ${branch}`, targetRepoPath)

  // 添加所有文件并提交
  execGitCommand('git add .', targetRepoPath)
  execGitCommand(`git commit -m '${commitMessage}'`, targetRepoPath)

  // 强制推送到远程仓库
  execGitCommand(`git push -f origin ${branch}`, targetRepoPath)

  console.log(`${branch} 分支的 dist 更新已成功推送。`)
}

// 复制生产环境的 dist 文件并上传
function copyProdDist() {
  console.log('复制生产环境的 dist 文件...')

  const targetDistPath = path.join(TARGET_REPO_PATH, 'dist')

  // 检查源 dist 文件是否存在
  checkPathExists(SOURCE_DIST_PATH)

  // 删除现有的 dist 目录
  if (fs.existsSync(targetDistPath)) {
    fs.rmdirSync(targetDistPath, { recursive: true })
  }

  // 复制文件夹（递归方式）
  copyDirectory(SOURCE_DIST_PATH, targetDistPath)

  console.log('生产环境 dist 文件复制完成。')
}

// 递归复制文件夹
function copyDirectory(src, dest) {
  const files = fs.readdirSync(src)

  // 如果目标文件夹不存在，创建它
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true })
  }

  files.forEach((file) => {
    const srcFile = path.join(src, file)
    const destFile = path.join(dest, file)

    // 如果是目录，则递归复制
    if (fs.statSync(srcFile).isDirectory()) {
      copyDirectory(srcFile, destFile)
    } else {
      // 如果是文件，则复制文件
      fs.copyFileSync(srcFile, destFile)
    }
  })
}

// 执行 NPM 脚本
function runNpmScript(script) {
  console.log(`执行 NPM 脚本: ${script}`)
  try {
    execSync(`npm run ${script}`, { stdio: 'inherit' })
    console.log(`NPM 脚本 ${script} 执行成功。`)
  } catch (err) {
    console.error(`NPM 脚本 ${script} 执行失败:`, err.message)
    process.exit(1)
  }
}

// 运行脚本
function main() {
  const env = process.argv[2] || 'test' // 默认环境为 'test'
  runNpmScript(env === 'production' ? 'build' : 'testing')

  const branch = env === 'production' ? 'master' : 'test'
  const commitMessage = env === 'production' ? '构建prod-dist' : '构建test-dist'

  copyProdDist()
  if (env === 'production') {
    // 复制生产环境的 dist 文件并上传
    uploadDist(branch, commitMessage)
  } else {
    // 上传测试环境的 dist 文件
    uploadDist(branch, commitMessage)
  }
}

// 执行主逻辑
main()
