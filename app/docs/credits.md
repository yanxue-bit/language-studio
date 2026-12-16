# 素材说明

- Natural Earth，Admin 0 Countries，1:10m cultural vectors，版本 5.1.1。公共领域，可修改和再分发。原始数据：https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/ ，条款：https://www.naturalearthdata.com/about/terms-of-use/ 。
- 本地文件 `src/data/koreaGeo.json`：从 Natural Earth 提取 South Korea，使用 mapshaper 保留 30% 顶点并启用 keep-shapes，坐标精度 0.0001 度。
- 三维几何、材质、照明、城市标记和交互均由本项目代码生成。地形起伏为风格化表达，不是海拔数据。
- 参考了 MapTiler 的国家多边形挤出示例所展示的制图表达方式，未复制其代码、样式或付费素材。
