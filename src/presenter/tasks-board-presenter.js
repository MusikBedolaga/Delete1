import TasksListComponent from "../view/tasks-list-component.js";
import TaskComponent from "../view/task-component.js";
import TaskBoardComponent from "../view/task-board-component.js";
import {render} from "../framework/render.js";
import {Status, StatusLabel} from "../const.js";
import TrashClearComponent from "../view/trash-clear-component.js";
import NoTaskComponent from "../view/no-task-component.js";

export default class TasksBoardPresenter {
    #boardContainer = null;
    #tasksModel = null;
    #tasksBoardComponent = new TaskBoardComponent();
    #boardTasks = [];

    constructor({boardContainer, tasksModel}) {
        this.#boardContainer = boardContainer;
        this.#tasksModel = tasksModel;

        this.#tasksModel.addObserver(this.#handleModelChange.bind(this));
        
    }
    
    init() {
        this.#boardTasks = [...this.#tasksModel.tasks];
        this.#renderBoard();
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
        const tasksListComponent = new TasksListComponent(
            status,
            StatusLabel[status],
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

    createTask() {
        const taskTitle = document.querySelector('#task-title').value.trim();
        if (!taskTitle) {
            return;
        }

        this.#tasksModel.addTask(taskTitle);

        document.querySelector('#task-title').value = '';
    }

    clearTrash() {
        this.#tasksModel.clearTrash();
    }

    #handleModelChange() {
        this.#boardTasks = [...this.#tasksModel.tasks];
        this.#clearBoard();
        this.#renderBoard();
    }

    #clearBoard() {
        this.#tasksBoardComponent.element.innerHTML = '';
    }

    #handleTaskDrop(taskId, newStatus, targetIndex) {
        this.#tasksModel.updateTaskStatus(taskId, newStatus, targetIndex);
    }
}