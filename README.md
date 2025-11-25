# ZJASJS Monorepo

基于 pnpm workspaces 的 monorepo 项目。

## 项目结构

```
.
├── packages/          # 共享包
│   └── ...
├── apps/             # 应用项目
│   └── ...
├── package.json      # 根 package.json
└── pnpm-workspace.yaml  # pnpm workspaces 配置
```

## 安装依赖

```bash
pnpm install
```

## 开发

```bash
# 运行所有项目的 dev 脚本
pnpm dev

# 运行特定项目
pnpm --filter <package-name> dev
```

## 构建

```bash
# 构建所有项目
pnpm build

# 构建特定项目
pnpm --filter <package-name> build
```

## 添加新包

在 `packages/` 或 `apps/` 目录下创建新目录，然后：

```bash
cd packages/your-package
pnpm init
```

## Workspaces 管理

查看所有 workspaces：
```bash
pnpm workspaces
```

