from odoo import api, fields, models

class StockPicking(models.Model):
    _inherit = "stock.picking"

    l10n_gr_edi_mark = fields.Char(
        string='Mark',
        # compute='_compute_from_l10n_gr_edi_document_ids',
        # store=True,
    )
    l10n_gr_edi_move_purpose = fields.Selection(
        selection=MOVE_PURPOSE_SELECTION,
        string='Move Purpose',
    )
    l10n_gr_edi_other_move_purpose = fields.Char(
        string='Specify move purpose',
    )
    l10n_gr_edi_loading_address_street = fields.Char(
        string="Loading street",
    )
    l10n_gr_edi_loading_address_number = fields.Char(
        string="Loading number",
    )
    l10n_gr_edi_loading_address_zip = fields.Char(
        string="Loading city",
    )
    l10n_gr_edi_loading_address_city = fields.Char(
        string="Loading postal zip",
    )
    l10n_gr_edi_delivery_address_street = fields.Char(
        string="Delivery street",
    )
    l10n_gr_edi_delivery_address_number = fields.Char(
        string="Delivery number",
    )
    l10n_gr_edi_delivery_address_zip = fields.Char(
        string="Delivery city",
    )
    l10n_gr_edi_delivery_address_city = fields.Char(
        string="Deivery postal code",
    )

    # TODO

    # creer tous les champs et les faire s'autocompleter etc etc
    # faire en sorte que quand on clique sur validate la DN s'envoie
    # recuperer le MARK et faire comme pour account move un onglet ou on peut DL le xml
    # dans account move faire en sorte que le bon de commande correspondant a la facture soit facilement trouvable
    # a voir mais rendre correlated invoice obligatoire si un good a ete vendu (pas service)

