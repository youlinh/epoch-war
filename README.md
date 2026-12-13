# 宇宙数字进化战

[在线试玩](https://youlinh.github.io/epoch-war/)

在 14 个时代、1,400 个关卡中采矿、招兵、升级，摧毁敌方基地。右上角的「自由选关」可试玩任意时代，战役进度保存在当前浏览器。

## 本地运行与测试

使用 Python 从仓库根目录启动静态服务器，然后访问 `http://127.0.0.1:8000/`。

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

使用 Node.js 22 或更新版本运行战斗和完整战役模拟。

```sh
node tests/battle.cjs
```

## 发布

GitHub Pages 从 `gh-pages` 分支根目录发布。更新 `dist/` 并提交后，将该目录的提交历史同步到发布分支。

```sh
git subtree push --prefix=dist origin gh-pages
```
