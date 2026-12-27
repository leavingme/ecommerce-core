frappe.pages["ecommerce-waybills"].on_page_load = function (wrapper) {
	const page = frappe.ui.make_app_page({ parent: wrapper, title: "运单回传", single_column: true });
	const root = $('<div class="p-4">').appendTo(page.main);
	const tools = $('<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px">').appendTo(root);
	const shop = $('<select class="form-control" aria-label="店铺" style="width:auto"><option value="">全部店铺</option></select>').appendTo(tools);
	const state = $('<select class="form-control" aria-label="回传状态" style="width:auto"><option value="">全部订单</option></select>').appendTo(tools);
	for (const name of ["待发货", "待平台核对", "已回传"]) state.append(new Option(name, name));
	const search = $('<input type="search" class="form-control" placeholder="平台订单、销售订单、出库单或运单号" style="flex:1;min-width:230px">').appendTo(tools);
	const stats = $('<div class="text-muted mb-3">').appendTo(root);
	const table = $('<div class="table-responsive">').appendTo(root);
	const footer = $('<div style="display:flex;gap:12px;justify-content:end;align-items:center">').appendTo(root);
	const api = frappe.hengtai_ecommerce;
	const button = (parent, label, fn) => $('<button class="btn btn-xs btn-default">').text(label).on("click", fn).appendTo(parent);
	let current = 1, version = 0;
	async function reload() {
		const request = ++version;
		const { message } = await frappe.call({
			method: "hengtai_ecommerce.xiaohongshu_operations.waybills", type: "GET",
			args: { store: shop.val(), state: state.val(), search: search.val().trim(), page: current },
		});
		if (request !== version) return;
		const selected = shop.val();
		shop.find("option:not(:first)").remove();
		for (const [id, label] of Object.entries(message.stores)) shop.append(new Option(label, id));
		shop.val(selected);
		stats.text(`共 ${message.total} 笔　请在整单出库并实际交运后回传。待平台核对的订单仅查询结果。`);
		table.empty();
		footer.empty();
		if (!message.rows.length) return table.text("没有符合条件的订单。");
		const grid = $('<table class="table table-hover"><thead><tr><th>平台订单 / 店铺</th><th>销售订单 / 履约仓</th><th>出库单</th><th>运单 / 承运商编码</th><th>回传状态</th><th>操作</th></tr></thead><tbody></tbody></table>').appendTo(table);
		for (const row of message.rows) {
			const tr = $("<tr>").appendTo(grid.find("tbody"));
			function cell(value, caption, dt, id) {
				const td = $("<td>").appendTo(tr);
				if (dt && id) $("<a>").attr("href", frappe.utils.get_form_link(dt, id)).text(value).appendTo(td);
				else td.text(value || "—");
				if (caption) $('<div class="small text-muted">').text(caption).appendTo(td);
			}
			cell(row.order_id, row.shop, "Ecommerce Order", row.name);
			cell(row.sales_order, row.warehouse, "Sales Order", row.sales_order);
			cell(row.delivery_note, "", "Delivery Note", row.delivery_note);
			cell(row.waybill_no, row.carrier_code);
			cell(row.state, row.shipping_confirmed_at);
			const td = $("<td>").appendTo(tr);
			if (row.action === "核对运单") button(td, row.action, () => api.confirmWaybill(reload, row.name));
			else if (row.action === "查询回传结果") button(td, row.action, () => api.reconcile(reload, row.name));
			else button(td, "查看订单", () => frappe.set_route("Form", "Ecommerce Order", row.name));
		}
		if (message.total > 20) {
			button(footer, "上一页", () => { current--; reload(); }).prop("disabled", current === 1);
			$("<span>").text(`${current} / ${Math.ceil(message.total / 20)}`).appendTo(footer);
			button(footer, "下一页", () => { current++; reload(); }).prop("disabled", current * 20 >= message.total);
		}
	}
	const reset = () => { current = 1; reload(); };
	shop.add(state).on("change", reset);
	search.on("input", frappe.utils.debounce(reset, 300));
	page.set_primary_action("刷新", reload);
	page.add_inner_button("电商订单", () => frappe.set_route("List", "Ecommerce Order"));
	$(wrapper).on("show", reload);
};
