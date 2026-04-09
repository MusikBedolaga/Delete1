import TasksListComponent from "../view/tasks-list-component.js";
import TaskComponent from "../view/task-component.js";
import TaskBoardComponent from "../view/task-board-component.js";
import {render} from "../framework/render.js";
import {Status, StatusLabel, UpdateType} from "../const.js";

const COLUMN_E2E = {
    [Status.BACKLOG]: {listId: `backlog`, groupClass: `backlog`},
    [Status.PROCESSING]: {listId: `processing`, groupClass: `processing`},
    [Status.DONE]: {listId: `done`, groupClass: `done`},
    [Status.TRASH]: {listId: `basket`, groupClass: `basket`},
};
import TrashClearComponent from "../view/trash-clear-component.js";
import NoTaskComponent from "../view/no-task-component.js";
import LoadingViewComponent from "../view/loading-view-component.js";

export default class TasksBoardPresenter {
    #boardContainer = null;
    #tasksModel = null;
    #tasksBoardComponent = new TaskBoardComponent();
    #boardTasks = [];
    #loadingView = null;

    constructor({boardContainer, tasksModel}) {
        this.#boardContainer = boardContainer;
        this.#tasksModel = tasksModel;

        this.#tasksModel.addObserver(this.#handleModelChange.bind(this));
    }

    async init() {
        this.#showLoading();
        await this.#tasksModel.init();
    }

    #showLoading() {
        if (this.#loadingView) {
            return;
        }
        this.#loadingView = new LoadingViewComponent();
        render(this.#loadingView, this.#boardContainer);
    }

    #hideLoading() {
        if (!this.#loadingView) {
            return;
        }
        this.#loadingView.element.remove();
        this.#loadingView.removeElement();
        this.#loadingView = null;
    }

    #renderTask(task, container) {
        const taskComponent = new TaskComponent({task});

        render(taskComponent, container);
    }

    #renderNoTask(container) {
        const noTaskComponent = new NoTaskComponent();

        render(noTaskComponent, container);
    }

    #renderClearTrashButton(container, isDisabled) {
        const trashClearComponent = new TrashClearComponent({
            onClick: () => this.clearTrash(),
            isDisabled
        });

        render(trashClearComponent, container);
    }

    #renderTasksList(status, container) {
        const {listId, groupClass} = COLUMN_E2E[status];
        const tasksListComponent = new TasksListComponent(
            status,
            StatusLabel[status],
            listId,
            groupClass,
            this.#handleTaskDrop.bind(this)
        );
        render(tasksListComponent, container);

        const tasksListElement = tasksListComponent.element.querySelector('.task-list');
        const tasksForStatus = this.#boardTasks.filter((task) => task.status === status);

        if (tasksForStatus.length === 0) {
            this.#renderNoTask(tasksListElement);
        } else {
            tasksForStatus.forEach((task) => {
                this.#renderTask(task, tasksListElement);
            });
        }

        if (status === Status.TRASH) {
            this.#renderClearTrashButton(tasksListComponent.element, tasksForStatus.length === 0);
        }
    }

    #renderBoard() {
        render(this.#tasksBoardComponent, this.#boardContainer);

        Object.values(Status).forEach((status) => {
            this.#renderTasksList(status, this.#tasksBoardComponent.element);
        });
    }

    async createTask() {
        const input = document.querySelector('#add-task');
        if (!input) {
            return;
        }
        const taskTitle = input.value.trim();
        if (!taskTitle) {
            return;
        }

        try {
            await this.#tasksModel.addTask(taskTitle);
            input.value = '';
        } catch (err) {
            throw err;
        }
    }

    async clearTrash() {
        await this.#tasksModel.clearTrash();
    }

    #handleModelChange(updateType, payload) {
        switch (updateType) {
            case UpdateType.INIT:
            case UpdateType.MAJOR:
                this.#rerenderBoardFromModel();
                break;
            case UpdateType.MINOR:
            case UpdateType.PATCH:
                this.#rerenderBoardFromModel();
                break;
            default:
                this.#rerenderBoardFromModel();
        }
    }

    #rerenderBoardFromModel() {
        this.#hideLoading();
        this.#boardTasks = [...this.#tasksModel.tasks];
        this.#clearBoard();
        this.#renderBoard();
    }

    #clearBoard() {
        this.#tasksBoardComponent.element.innerHTML = '';
    }

    async #handleTaskDrop(taskId, newStatus, targetIndex) {
        await this.#tasksModel.updateTaskStatus(taskId, newStatus, targetIndex);
    }
}