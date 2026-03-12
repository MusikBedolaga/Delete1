import TasksListComponent from "../view/tasks-list-component.js";
import TaskComponent from "../view/task-component.js";
import TaskBoardComponent from "../view/task-board-component.js";
import {render} from "../framework/render.js";
import {Status, StatusLabel} from "../const.js";
import TrashClearComponent from "../view/trash-clear-component.js";

export default class TasksBoardPresenter {
    #boardContainer = null;
    #tasksModel = null;

    constructor({boardContainer, tasksModel}) {
        this.#boardContainer = boardContainer;
        this.#tasksModel = tasksModel;
    }
    
    init() {
        const tasksBoardComponent = new TaskBoardComponent();
        render(tasksBoardComponent, this.#boardContainer);

        const tasks = this.#tasksModel.getTasks();
        const statuses = [Status.BACKLOG, Status.PROCESSING, Status.DONE, Status.TRASH];

        for (const status of statuses) {
            const tasksListComponent = new TasksListComponent(status, StatusLabel[status]);
            render(tasksListComponent, tasksBoardComponent.getElement());

            const tasksListElement = tasksListComponent.getElement().querySelector('.task-list');
            const tasksByStatus = tasks.filter((task) => task.status === status);

            for (const task of tasksByStatus) {
                const taskComponent = new TaskComponent({task});
                render(taskComponent, tasksListElement);
            }

            if (status === Status.TRASH) {
                render(new TrashClearComponent(), tasksListComponent.getElement());
            }
        }
    }
}