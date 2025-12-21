import { Image } from 'react-native';
// import { Image } from 'expo-image';
import { Card } from '@/components/ui/card';

export function MenuItemCard() {
  return (
    <>
      <Card className="col-span-1 flex-1 pt-0 overflow-hidden">
        {/*<Image*/}
        {/*  source={require('../../public/element/1.png')}*/}
        {/*  className="h-8"*/}
        <Image
          source={require('../../public/element/1.png')}
          className="object-cover h-16 aspect-square"
        />
        {/*/>*/}
      </Card>
    </>
  )
}
