import { APIRequestContext } from '@playwright/test';
import { RepoController } from '../controllers/RepoController';
import { OrgController } from '../controllers/OrgController';
import { UserController } from '../controllers/UserController';

export class Api {
  public readonly repoController: RepoController;
  public readonly orgController: OrgController;
  public readonly userController: UserController;

  constructor(request: APIRequestContext) {
    this.repoController = new RepoController(request);
    this.orgController = new OrgController(request);
    this.userController = new UserController(request);
  }
}
