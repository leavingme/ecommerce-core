frappe.pages["ecommerce-products"].on_page_load = function (wrapper) {
	const page = frappe.ui.make_app_page({ parent: wrapper, title: __("商品目录"), single_column: true });
	const root = $('<div class="p-4"></div>').appendTo(page.main);
	const tools = $('<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px"></div>').appendTo(root);
	function select(label, options) {
		const el = $('<select class="form-control" style="width:auto"></select>').attr("aria-label", label).appendTo(tools);
		for (const text of options) el.append(new Option(text, text === options[0] ? "" : text));
		return el;
	}
	const store = select("店铺", ["全部店铺"]);
	const mapped = select("映射状态", ["全部映射状态", "待映射", "已映射"]);
	const listed = select("上下架状态", ["全部上下架状态", "已上架", "已下架", "状态未知"]);
	const kind = select("商品类型", ["全部类型", "普通商品", "渠道商品"]);
	const query = $('<input type="search" class="form-control" placeholder="商品名、商品 ID、SKU 或物料编码" style="flex:1;min-width:220px">').appendTo(tools);
	const stats = $('<div class="mb-3 text-muted"></div>').appendTo(root);
	const table = $('<div class="table-responsive"></div>').appendTo(root);
	const footer = $('<div style="display:flex;gap:12px;align-items:center;justify-content:end"></div>').appendTo(root);
	let rows = [], index = 0, version = 0;
	const size = 20;
	const status = row => row.listed == null ? "状态未知" : row.listed ? "已上架" : "已下架";
	const button = (parent, label, fn) => $('<button class="btn btn-xs btn-default"></button>').text(label).on("click", fn).appendTo(parent);
	function draw() {
		const term = query.val().trim().toLowerCase();
		const result = rows.filter(r =>
			(!store.val() || r.store === store.val()) &&
			(!mapped.val() || r.mapped === (mapped.val() === "已映射")) &&
			(!listed.val() || status(r) === listed.val()) &&
			(!kind.val() || !!r.channel === (kind.val() === "渠道商品")) &&
			(!term || [r.title, r.product_id, r.sku_id, r.item].some(t => t?.toLowerCase().includes(term))));
		const count = result.filter(r => r.mapped).length;
		const products = new Set(result.map(r => r.store + "/" + r.product_id)).size;
		const time = result.map(r => r.synced_on).sort()[0]?.slice(0, 16);
		stats.text(`商品 ${products} 款　SKU ${result.length}　已映射 ${count}　待映射 ${result.length-count}` + (time ? "　目录同步时间 " + time : ""));
		table.empty();
		footer.empty();
		if (!result.length) return table.text("没有符合条件的商品。");
		const grid = $('<table class="table table-hover"><thead><tr><th>商品 / SKU</th><th>店铺</th><th>平台状态</th><th>ERP 物料</th><th>商品映射</th></tr></thead><tbody></tbody></table>').appendTo(table);
		for (const row of result.slice(index, index + size)) {
			const tr = $("<tr>").appendTo(grid.find("tbody"));
			const cell = $("<td style='min-width:220px;max-width:420px;overflow-wrap:anywhere'>").appendTo(tr);
			$("<strong>").text(row.title).attr("title", "商品 ID " + row.product_id).appendTo(cell);
			$('<div class="text-muted small">').text(row.sku_id).appendTo(cell);
			$("<td>").text(row.shop).appendTo(tr);
			const platform = $("<td>").appendTo(tr);
			$("<span>").addClass(row.listed ? "text-success" : "text-muted").text(status(row)).appendTo(platform);
			$('<div class="small text-muted">').text(row.channel ? "渠道商品" : "普通商品").appendTo(platform);
			const item = $("<td>").appendTo(tr);
			if (row.item) $("<a>").attr("href", frappe.utils.get_form_link("Item", row.item)).text(row.item).appendTo(item);
			else item.text("待映射");
			const action = $("<td>").appendTo(tr);
			if (row.mapping) button(action, row.mapped ? "查看映射" : "核对映射", () => frappe.set_route("Form", "Ecommerce Item", row.mapping));
			else button(action, "建立映射", () => frappe.hengtai_ecommerce.mapProduct(row));
		}
		button(footer, "上一页", () => { index -= size; draw(); }).prop("disabled", !index);
		$("<span>").text(`${index / size + 1} / ${Math.ceil(result.length / size)}`).appendTo(footer);
		button(footer, "下一页", () => { index += size; draw(); }).prop("disabled", index + size >= result.length);
	}
	tools.on("input change", () => { index = 0; draw(); });
	async function reload() {
		const request = ++version;
		const { message } = await frappe.call({ method: "hengtai_ecommerce.xiaohongshu_operations.products", type: "GET" });
		if (request !== version) return;
		rows = message || [];
		const current = store.val();
		store.find("option:not(:first)").remove();
		const names = new Map(rows.map(r => [r.store, r.shop]));
		names.forEach((title, key) => store.append(new Option(title, key)));
		store.val(names.has(current) ? current : "");
		if (frappe.route_options?.pending) {
			mapped.val("待映射");
			frappe.route_options = null;
		}
		index = 0;
		draw();
	}
	page.set_primary_action("同步小红书商品目录", () => frappe.hengtai_ecommerce.promptCatalogSync(reload));
	page.add_inner_button("商品映射", () => frappe.set_route("List", "Ecommerce Item"));
	page.add_inner_button("刷新", reload);
	$(wrapper).on("show", reload);
};
