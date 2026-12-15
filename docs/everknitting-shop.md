# Ever Knitting 商品链接与订单草稿

首页和导航链接到 `/{locale}/shop`。公开样衣由 `lib/collection.ts` 指定四款，价格来自 Medusa 的 Sample 规格常规美元价格。更改价格只需编辑该规格。在 Medusa 新建的其他款式不会自动公开列出。任何拿到链接的人都能访问，不能用于传递客户隐私。

1. 在 Medusa 新建商品或打开已发布商品，设置标题、款式图、稳定的 Handle 和至少一个规格。仅分配到 **Everknitting** 渠道。打开 Ever Knitting 区域，选好语言后点 **Copy product link**。需要停止接单时改为 Draft 或移出渠道。
2. 客户通过 `/{locale}/shop/{handle}` 选择规格和数量。加入购物车后可以继续打开其他分享链接。购物车在同一浏览器跨页面、跨语言保存。支持英语、德语、法语、西班牙语和意大利语。
3. 在 `/{locale}/cart` 修改数量或移除款式，在 `/{locale}/checkout` 填写联系人、交付城市和备注并提交。页面返回 EK 编号后购物车清空。
4. 在 **Orders → Drafts** 中筛选 Everknitting，客户的 EK-123 对应草稿 #123。核对商品、单价、地址和运费后人工联系。样衣按提交时的后台价格计价。Made to order 的零价仅是待报价占位，开票前必须填好。当前不自动收款、发邮件或转换为正式订单。

## 开票和链接

可直接在 Orders → Drafts 新建草稿，选择 Everknitting 渠道、美元区域、客户和商品。检查每行单价、数量、运费和总额。也可以打开网站提交的现有草稿继续编辑。Copy product link 只提供选款入口，不含应付金额。

Send invoice 和 Copy checkout link 目前仅用于本机沙盒，邮件进入本机测试邮箱。正式环境还需接通收款、支付结果核验和订单入账。对外发信还需配置发信服务。

## 部署

先部署共享 Medusa 后端的 Everknitting 商品详情和草稿接口。后端使用独立的 `EVERKNITTING_DRAFT_TOKEN`，如有多个美元区域，配置 `EVERKNITTING_REGION_ID`。Cloudflare Pages 正式环境配置 `EVERKNITTING_MEDUSA_URL`、`EVERKNITTING_PUBLISHABLE_KEY` 和相同的 `EVERKNITTING_DRAFT_TOKEN`。全部使用服务端环境变量。预览部署及本地测试使用独立配置。

通过 `npm test` 和 `npm run build` 验证项目。正式环境只做只读检查和无效提交测试，除非明确允许创建测试草稿。无需重复初始化目录或渠道。
