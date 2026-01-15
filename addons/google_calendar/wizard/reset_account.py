# Part of Odoo. See LICENSE file for full copyright and licensing details.

from odoo import api, fields, models


class GoogleCalendarAccountReset(models.TransientModel):
    _name = 'google.calendar.account.reset'
    _description = 'Google Calendar Account Reset'

    user_id = fields.Many2one('res.users', default=lambda self: self.env.user)
    delete_policy = fields.Selection(
        [('dont_delete', "Keep all events (recommended)"),
         ('delete_odoo', "Delete synced events from Odoo"),
        ], string="User's Existing Events", required=True, default='dont_delete',
        help="This will only affect events for which the user is the owner")
    sync_policy = fields.Selection([
        ('new', "Synchronize only new events"),
        ('all', "Synchronize all existing events"),
    ], string="Next Synchronization", required=True, default='new')

    def reset_account(self):
        self.user_id.res_users_settings_id._set_google_auth_tokens(False, False, 0)
        self.user_id.write({
            'google_calendar_sync_token': False,
            'google_calendar_cal_id': False,
        })

        if self.delete_policy == 'delete_odoo':
            events = self.env['calendar.event'].search([
                ('user_id', '=', self.user_id.id),
                ('google_id', '!=', False)])
            recurrences = self.env['calendar.recurrence'].search([
                ('base_event_id', 'in', events.ids),
                ('google_id', '!=', False)])

            # Flag need_sync as False in order to skip the write permission when resetting.
            events.with_context(skip_event_permission=True).google_id = False
            recurrences.with_context(skip_event_permission=True).google_id = False
            events.unlink()

        self.user_id.stop_google_synchronization()
        return {'type': 'ir.actions.client', 'tag': 'reload'}

    def resync_account(self):
        events = self.env['calendar.event'].search([
            ('user_id', '=', self.user_id.id),
            ('google_id', '!=', False)])

        # Define which events must be synchronized in the next synchronization:
        # in 'all' sync policy we activate the sync for all events and in the 'new'
        # sync policy we set it as False for skipping existing event synchronization.
        next_sync_update = {}
        if self.sync_policy == 'all':
            next_sync_update['need_sync'] = True
        elif self.sync_policy == 'new':
            next_sync_update['need_sync'] = False

        # Write the next sync update attribute on the existing events.
        events.with_context(skip_event_permission=True).write(next_sync_update)

        self.user_id.res_users_settings_id._set_google_auth_tokens(False, False, 0)
        self.user_id.write({
            'google_calendar_sync_token': False,
            'google_calendar_cal_id': False,
        })
