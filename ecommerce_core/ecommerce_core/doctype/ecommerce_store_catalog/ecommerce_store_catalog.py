import frappe
from frappe.model.document import Document


class EcommerceStoreCatalog(Document):
	def validate(self):
		if not frappe.db.exists("Ecommerce Store", {"name": self.store, "seller_id": self.seller_id}):
			frappe.throw("目录所属店铺不一致。")
