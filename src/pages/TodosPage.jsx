function TodosPage({ todoState, addTodo, completeTodo, updateTodo }) {
  return (
    <div>
      <TodoForm onAddTodo={addTodo} isSaving={todoState.isSaving} />
      <TodoList
        todoList={todoState.todoList}
        isLoading={todoState.isLoading}
        onCompleteTodo={completeTodo}
        onUpdateTodo={updateTodo}
      />
      {todoState.errorMessage && (
        <div id="error">
          <hr />
          <img
            src="/src/assets/error-icon.png"
            width="50px"
            height="50px"
            alt="Error"
          />
          <p>{todoState.errorMessage}</p>
          <button onClick={() => dispatch({ type: todoActions.completeError })}>
            Dismiss
          </button>
        </div>
      )}
      <hr />
      <TodosViewForm
        sortDirection={sortDirection}
        setSortDirection={setSortDirection}
        sortField={sortField}
        setSortField={setSortField}
        queryString={queryString}
        setQueryString={setQueryString}
      />
    </div>
  );
}

export default TodosPage;
