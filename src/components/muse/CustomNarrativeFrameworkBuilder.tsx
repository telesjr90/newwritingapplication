import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';

const CustomNarrativeFrameworkBuilder: React.FC = () => {
    const [frameworkName, setFrameworkName] = useState('');
    const [keyPoints, setKeyPoints] = useState<string[]>([]);
    const [newKeyPoint, setNewKeyPoint] = useState('');

    const handleAddKeyPoint = () => {
        if (newKeyPoint) {
            setKeyPoints([...keyPoints, newKeyPoint]);
            setNewKeyPoint('');
        }
    };

    const onDragEnd = (result: any) => {
        if (!result.destination) {return;}
        const reorderedKeyPoints = Array.from(keyPoints);
        const [removed] = reorderedKeyPoints.splice(result.source.index, 1);
        reorderedKeyPoints.splice(result.destination.index, 0, removed);
        setKeyPoints(reorderedKeyPoints);
    };

    return (
        <div>
            <h2>Custom Narrative Framework Builder</h2>
            <input
                type="text"
                value={frameworkName}
                onChange={(e) => setFrameworkName(e.target.value)}
                placeholder="Framework Name"
            />
            <h3>Key Points</h3>
            <input
                type="text"
                value={newKeyPoint}
                onChange={(e) => setNewKeyPoint(e.target.value)}
                placeholder="Add Key Point"
            />
            <button onClick={handleAddKeyPoint}>Add Key Point</button>
            <DragDropContext onDragEnd={onDragEnd}>
                <Droppable droppableId="keyPoints">
                    {(provided) => (
                        <ul {...provided.droppableProps} ref={provided.innerRef}>
                            {keyPoints.map((point, index) => (
                                <Draggable key={point} draggableId={point} index={index}>
                                    {(provided) => (
                                        <li ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps}>
                                            {point}
                                        </li>
                                    )}
                                </Draggable>
                            ))}
                            {provided.placeholder}
                        </ul>
                    )}
                </Droppable>
            </DragDropContext>
        </div>
    );
};

export default CustomNarrativeFrameworkBuilder; 