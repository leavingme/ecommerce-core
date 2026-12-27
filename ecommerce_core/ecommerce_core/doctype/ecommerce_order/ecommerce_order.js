frappe.ui.form.on("Ecommerce Order", {
	refresh(frm) {
		const d = frm.doc;
		const api = frappe.hengtai_ecommerce;
		const refresh = () => frm.reload_doc();
		const info = JSON.parse(d.items_json || "{}");
		const lines = frm.fields_dict.order_lines.$wrapper.empty();
		const table = $('<table class="table"><thead><tr><th>商品 / 下单 SKU</th><th>数量</th><th>实付金额</th><th>履约 SKU</th></tr></thead><tbody></tbody></table>').appendTo(lines);
		for (const item of info.items || []) {
			const tr = $("<tr>").appendTo(table.find("tbody"));
			const cell = $("<td>").text(item.name || "—").appendTo(tr);
			$('<div class="small text-muted">').text(item.sku_id).appendTo(cell);
			$("<td>").text(item.qty).appendTo(tr);
			$("<td>").text("¥" + (item.paid_cents / 100).toFixed(2)).appendTo(tr);
			$("<td>").text((item.components || []).map(c => c.sku_id + " × " + c.qty).join("、") || "—").appendTo(tr);
		}
		if (!frappe.boot.hengtai_xiaohongshu_core_operations || !d.store?.startsWith("XHS-")) return;
		frm.add_custom_button("店铺商品映射", () => {
			frappe.route_options = { integration: "Hengtai Ecommerce", custom_xhs_seller_id: d.seller_id };
			frappe.set_route("List", "Ecommerce Item");
		});
		if (d.sales_order) {
			frm.add_custom_button("打开销售订单", () => frappe.set_route("Form", "Sales Order", d.sales_order));
			if (d.delivery_note) frm.add_custom_button("打开销售出库单", () => frappe.set_route("Form", "Delivery Note", d.delivery_note));
			if (d.shipping_status === "待平台核对") frm.add_custom_button("查询回传结果", () => api.reconcile(refresh, d.name));
			else if (!d.shipping_status && d.review_status === "已有销售订单" && d.platform_status === 4 && ["red_bonded", "red_auto"].includes(info.logistics)) {
				frm.add_custom_button("回传运单", () => api.confirmWaybill(refresh, d.name));
			}
		} else if (["待核对建单", "已履约历史单"].includes(d.review_status)) {
			frm.add_custom_button(d.review_status === "已履约历史单" ? "生成历史核对草稿" : "生成销售订单草稿",
				() => api.confirmSalesDraft(refresh, d.name));
		}
	},
});
