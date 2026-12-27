import re

import frappe
from frappe.model.document import Document


class EcommerceStore(Document):
	def validate(self):
		if not re.fullmatch(r"[a-zA-Z0-9_-]{1,80}", self.seller_id or ""):
			frappe.throw("平台店铺 ID 格式无效。")
		if not self.is_new() and (self.has_value_changed("platform") or self.has_value_changed("seller_id")):
			frappe.throw("已绑定的平台和店铺 ID 不能变更。")
		if not self.enabled:
			return
		if not (self.bonded_warehouse or self.self_ship_warehouse):
			frappe.throw("请至少配置一个履约仓。")
		for warehouse in (self.bonded_warehouse, self.self_ship_warehouse):
			if warehouse and not frappe.db.exists(
				"Warehouse", {"name": warehouse, "company": self.company, "disabled": 0, "is_group": 0}
			):
				frappe.throw("请选择销售公司下已启用的非分组仓库。")
		if frappe.db.get_value("Customer", self.channel_customer, "disabled"):
			frappe.throw("渠道客户已停用。")

	def after_insert(self):
		frappe.get_doc(
			doctype="Ecommerce Authorization", store=self.name, platform=self.platform,
			seller_id=self.seller_id, shop_name=self.shop_name,
		).insert(ignore_permissions=True)

	def on_trash(self):
		frappe.throw("请停用店铺以保留授权及业务关联。")
