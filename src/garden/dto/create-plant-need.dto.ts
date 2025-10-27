import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNumber,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
  registerDecorator,
  ValidationOptions,
} from 'class-validator';
import { EnvironmentParameter } from '../enums/environment-parameter.enum';

/**
 * --- MÉTHODE RECOMMANDÉE ---
 * On crée un décorateur personnalisé `@MinLessThanOrEqualMax()`
 * compatible avec Swagger et class-validator.
 */
@ValidatorConstraint({ name: 'MinLessThanOrEqualMax', async: false })
export class MinLessThanOrEqualMaxConstraint
  implements ValidatorConstraintInterface
{
  validate(_: any, args: ValidationArguments) {
    const obj = args.object as any;
    return (
      typeof obj.minValue === 'number' &&
      typeof obj.maxValue === 'number' &&
      obj.minValue <= obj.maxValue
    );
  }

  defaultMessage(args: ValidationArguments) {
    return `La valeur minimale (minValue) doit être inférieure ou égale à la valeur maximale (maxValue).`;
  }
}

export function MinLessThanOrEqualMax(validationOptions?: ValidationOptions) {
  return function (object: any, propertyName: string) {
    registerDecorator({
      name: 'MinLessThanOrEqualMax',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: MinLessThanOrEqualMaxConstraint,
    });
  };
}

export class CreatePlantNeedDto {
  @ApiProperty({ enum: EnvironmentParameter })
  @IsEnum(EnvironmentParameter)
  parameter: EnvironmentParameter;

  @ApiProperty({ description: 'Valeur minimale du paramètre' })
  @IsNumber()
  minValue: number;

  @ApiProperty({ description: 'Valeur maximale du paramètre' })
  @IsNumber()
  maxValue: number;

  // ✅ Décorateur placé ici pour valider la cohérence entre min et max
  @MinLessThanOrEqualMax({
    message:
      'La valeur minimale (minValue) doit être inférieure ou égale à la valeur maximale (maxValue).',
  })
  dummyCheck: any; // hack logique — pas de champ réel, juste pour déclencher la validation
}

export { EnvironmentParameter };
