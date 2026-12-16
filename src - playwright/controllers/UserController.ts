import { BaseController } from './BaseController';

export class UserController extends BaseController {
    async deleteUser(userName: string) {
        return await this.request.delete(`/api/v1/admin/users/${userName}`, {
            headers: this.adminHeaders(),
        })
    }
}
