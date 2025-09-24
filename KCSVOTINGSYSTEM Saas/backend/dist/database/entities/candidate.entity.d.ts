import { Category } from './category.entity';
import { Vote } from './vote.entity';
export declare class Candidate {
    id: string;
    categoryId: string;
    category: Category;
    name: string;
    photoUrl?: string | null;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
    votes?: Vote[];
}
