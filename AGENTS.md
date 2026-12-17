# 维护此 Skill

- 只在修改 Skill 本身时提交。开始前核对当前仓库和 `git status --short`，保留已有改动。生成的学习资料、私有数据和凭据不得混入公开提交。
- 检查本轮差异、受影响的生成和交互功能，再检查 `git diff --check`。不要改写历史或强制推送。
- 仅在维护者明确启用了本地 Git 设置 `skills.autopublish=true` 且使用其版本管理工作区时，每轮修改通过检查后自动提交并推送。在本仓库根目录运行 `python3 ../skill_versions.py save knowledge-visualizer "简述本次修改"`。如有无关修改，先隔离本次变更，只提交本次内容。直接提交时维护者安装的本地钩子也会尝试推送 main。
- 提交后核对工作区与 `git ls-remote origin refs/heads/main`，只有远端与本地提交号相同才报告已同步。同步失败时保留本地提交，说明原因。其他克隆不默认开启自动发布；遵循当前用户要求。
